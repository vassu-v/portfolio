#!/usr/bin/env node
// Print /resume/ to public/resume.pdf (A4) with headless Chrome.
//
//   npm run build:resume                  uses the dev server at http://localhost:4321
//   node scripts/build-resume.mjs --url http://localhost:4321 --out public/resume.pdf
//
// Needs the dev (or preview) server running. Chrome is found like scripts/compare.mjs does
// (CHROME_PATH, then the usual install paths). Site-relative links are rewritten to the public
// site so they still work from inside the PDF.
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://shoryavardhaan.vercel.app'
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean).find(p => existsSync(p))

const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : dflt }
const base = arg('--url', 'http://localhost:4321').replace(/\/$/, '')
const out = resolve(ROOT, arg('--out', 'public/resume.pdf'))

if (!CHROME) { console.error('Chrome not found. Set CHROME_PATH.'); process.exit(1) }

const browser = await chromium.launch({ executablePath: CHROME })
try {
  const page = await browser.newPage()
  await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' })
  const res = await page.goto(`${base}/resume/`, { waitUntil: 'networkidle' }).catch(e => { throw new Error(`Could not open ${base}/resume/ (is the dev server running?)\n${e.message}`) })
  if (!res || !res.ok()) throw new Error(`${base}/resume/ answered ${res?.status()}`)
  await page.evaluate(async site => {
    await document.fonts.ready
    // site-relative links point at the public site inside the PDF
    for (const a of document.querySelectorAll('a[href^="/"]')) a.href = site + a.getAttribute('href')
  }, SITE)
  // the sheet is exactly one A4 page in print and clips anything past it: refuse to print a cut-off résumé
  const spare = await page.evaluate(() => {
    const s = document.querySelector('.sheet'), last = s?.lastElementChild
    if (!s || !last) return null
    return Math.floor(s.getBoundingClientRect().bottom - parseFloat(getComputedStyle(s).paddingBottom) - last.getBoundingClientRect().bottom)
  })
  if (spare == null) throw new Error('no .sheet on /resume/')
  if (spare < 0) throw new Error(`résumé overflows one A4 page by ${-spare}px: cut a line`)
  console.log(`fits one A4 page, ${spare}px to spare`)
  mkdirSync(dirname(out), { recursive: true })
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true })
  const pdf = await import('node:fs').then(fs => fs.readFileSync(out, 'latin1'))
  const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length
  console.log(`resume.pdf: ${pages} page${pages === 1 ? '' : 's'}, ${(statSync(out).size / 1024).toFixed(0)} KB -> ${out}`)
} finally {
  await browser.close()
}
