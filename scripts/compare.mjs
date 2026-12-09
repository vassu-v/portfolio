#!/usr/bin/env node
// Pixel-compare a route between the old plain site and the new Astro site.
//
//   node scripts/compare.mjs <route> [options]
//
//   <route>            path on both servers, e.g. /  /blog/  /blog/pixel-budget/  /projects/buy4chai/
//   --w 1280 --h 860   viewport (default 1280x860). Phones: --w 390 --h 844 (also sets touch + mobile UA)
//   --theme dark|light theme saved in localStorage before load (default dark)
//   --mode human|machine  home page view mode (default human)
//   --full             full-page screenshot (scrolls the page first so lazy/observed content renders)
//   --sel <css>        screenshot only this element (first match), on both sites
//   --scroll <px>      scroll to this y before the shot (viewport shots)
//   --hover <css>      hover this element before the shot (e.g. '.row', '#tools .tool[data-k=react]')
//   --click <css>      click this element before the shot
//   --wait <ms>        extra settle time before the shot (default 500)
//   --motion           do NOT emulate prefers-reduced-motion (intro is skipped with a key press)
//   --no-mask          don't mask live regions (see MASK below)
//   --mask <css>       extra selector(s) to mask, comma separated
//   --threshold <0-1>  pixelmatch colour threshold (default 0.1)
//   --fail <pct>       exit 1 if mismatch % is above this
//   --out <dir>        output folder (default .compare/<route>-<w>x<h>-<theme>[...])
//   --old <url> --new <url>  servers (default http://localhost:5173 and http://localhost:4321)
//
// Prints:  mismatch 0.123% (1,234 / 1,100,800 px)  old 1280x860  new 1280x860  -> <out>
// and writes old.png, new.png, diff.png (changed pixels in red over a faded copy of old).
//
// Determinism: reduced motion is emulated (the old and new home pages both skip the intro then),
// Date is frozen, Math.random is seeded, the live GitHub API is blocked (both sites fall back to
// /data/github.json), the CRT canvas is hidden, the caret and agent cursor are hidden, fonts and
// images are awaited, and live regions (clock, days counter, commit-map cells + count) are masked.
import { chromium } from 'playwright-core'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean)

/** Live / time-based regions, masked on both sides unless --no-mask. */
const MASK = ['#clk', '#days', '#dsec', '#gcount', '#graph', '.graph']
/** Fixed "now" for Date (keeps relative labels like "6mo ago" stable). Override: COMPARE_NOW=... */
const NOW = process.env.COMPARE_NOW || '2026-12-09T12:00:00+05:30'

// ---------------------------------------------------------------- args
function parseArgs(argv) {
  const o = { w: 1280, h: 860, theme: 'dark', mode: 'human', wait: 500, threshold: 0.1, mask: true, extraMask: [], old: 'http://localhost:5173', new: 'http://localhost:4321' }
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], next = () => { const v = argv[++i]; if (v == null) throw new Error(`${a} needs a value`); return v }
    switch (a) {
      case '--w': o.w = +next(); break
      case '--h': o.h = +next(); break
      case '--theme': o.theme = next(); break
      case '--mode': o.mode = next(); break
      case '--full': o.full = true; break
      case '--sel': o.sel = next(); break
      case '--scroll': o.scroll = +next(); break
      case '--hover': o.hover = next(); break
      case '--click': o.click = next(); break
      case '--wait': o.wait = +next(); break
      case '--motion': o.motion = true; break
      case '--no-mask': o.mask = false; break
      case '--mask': o.extraMask.push(...next().split(',').map(s => s.trim()).filter(Boolean)); break
      case '--threshold': o.threshold = +next(); break
      case '--fail': o.fail = +next(); break
      case '--out': o.out = next(); break
      case '--old': o.old = next().replace(/\/$/, ''); break
      case '--new': o.new = next().replace(/\/$/, ''); break
      case '-h': case '--help': o.help = true; break
      default: if (a.startsWith('--')) throw new Error(`unknown option ${a}`); rest.push(a)
    }
  }
  o.route = rest[0] || '/'
  // Git Bash rewrites a leading "/" into its install path ("C:/Program Files/Git/blog/"); undo that
  // (or set MSYS_NO_PATHCONV=1, or run from PowerShell)
  const msys = /^[A-Za-z]:[\\/](?:.*?[\\/])?Git[\\/]?(.*)$/i.exec(o.route)
  if (msys) o.route = '/' + msys[1].replace(/\\/g, '/')
  if (!o.route.startsWith('/')) o.route = '/' + o.route
  if (!['dark', 'light'].includes(o.theme)) throw new Error('--theme must be dark or light')
  return o
}

const opts = (() => { try { return parseArgs(process.argv.slice(2)) } catch (e) { console.error(String(e.message)); process.exit(2) } })()
if (opts.help) {
  console.log(readUsage()); process.exit(0)
}
function readUsage() { return 'usage: node scripts/compare.mjs <route> [--w 1280 --h 860] [--theme dark|light] [--mode human|machine] [--full] [--sel css] [--scroll px] [--hover css] [--click css] [--wait ms] [--motion] [--no-mask] [--mask css] [--threshold 0.1] [--fail pct] [--out dir] [--old url] [--new url]' }

const slug = s => s.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'home'
const outDir = resolve(opts.out || join(ROOT, '.compare', [slug(opts.route), `${opts.w}x${opts.h}`, opts.theme, opts.mode !== 'human' && opts.mode, opts.full && 'full', opts.sel && 'sel-' + slug(opts.sel), opts.hover && 'hover-' + slug(opts.hover), opts.scroll && 'y' + opts.scroll].filter(Boolean).join('-')))
mkdirSync(outDir, { recursive: true })

// ---------------------------------------------------------------- browser
const executablePath = CHROME_CANDIDATES.find(p => existsSync(p))
if (!executablePath) { console.error('Chrome not found; set CHROME_PATH'); process.exit(2) }
const phone = opts.w < 600
const browser = await chromium.launch({ executablePath, headless: true, args: ['--hide-scrollbars', '--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb'] })

/** In-page setup, before any site script: theme/mode, seeded Math.random, hidden CRT + caret. */
function initScript({ theme, mode }) {
  try { localStorage.setItem('v4.theme', theme); localStorage.setItem('v4.mode', mode) } catch {}
  let s = 0x2f6b3a1
  Math.random = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const css = '#crt{visibility:hidden!important}#cur{display:none!important}*{caret-color:transparent!important}html{scroll-behavior:auto!important}'
  const add = () => { const st = document.createElement('style'); st.dataset.compare = ''; st.textContent = css; (document.head || document.documentElement).appendChild(st) }
  if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add)
}

async function shoot(base, file) {
  const ctx = await browser.newContext({
    viewport: { width: opts.w, height: opts.h }, deviceScaleFactor: 1,
    reducedMotion: opts.motion ? 'no-preference' : 'reduce', colorScheme: opts.theme,
    hasTouch: phone, isMobile: phone,
    ...(phone ? { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' } : {}),
  })
  await ctx.clock.setFixedTime(new Date(NOW))
  await ctx.addInitScript(initScript, { theme: opts.theme, mode: opts.mode })
  // the live contributions API differs from minute to minute: force both sites onto the cached JSON
  await ctx.route(/github-contributions-api\.jogruber\.de|api\.github\.com/, r => r.abort())
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const url = base + opts.route
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 }).catch(e => { throw new Error(`${url}: ${e.message}`) })
  if (!res || res.status() >= 400) throw new Error(`${url}: HTTP ${res?.status()}`)
  await page.evaluate(() => document.fonts.ready)
  if (opts.motion) { await page.keyboard.press('Shift'); await page.waitForTimeout(1500) } // skip the home intro
  // walk the page so IntersectionObserver-driven content (reveals, graph draw, counters) settles
  await page.evaluate(async () => {
    const step = Math.max(200, innerHeight * .6), sleep = ms => new Promise(r => setTimeout(r, ms))
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await sleep(60) }
    scrollTo(0, document.documentElement.scrollHeight); await sleep(150); scrollTo(0, 0); await sleep(150)
  })
  // every image that is laid out (lazy ones included: the scroll pass has started them) must have
  // loaded and decoded, otherwise parallel runs catch some before they paint
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.evaluate(async () => {
    const shown = [...document.images].filter(i => (i.currentSrc || i.src) && i.getClientRects().length)
    const loaded = i => i.complete ? Promise.resolve() : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }) })
    const all = Promise.all(shown.map(i => loaded(i).then(() => i.decode?.().catch(() => {}))))
    await Promise.race([all, new Promise(r => setTimeout(r, 10000))])
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
  if (opts.scroll) await page.evaluate(y => scrollTo(0, y), opts.scroll)
  if (opts.click) await page.locator(opts.click).first().click()
  if (opts.hover) await page.locator(opts.hover).first().hover()
  await page.mouse.move(-10, -10).catch(() => {})
  if (opts.hover) await page.locator(opts.hover).first().hover()
  await page.waitForTimeout(opts.wait)
  // Masks are painted in the page as magenta boxes measured right before the shot (absolute in
  // document coordinates, or fixed for elements inside a fixed ancestor), after finishing running
  // transitions. Playwright's own mask measured mid-reveal and drifted, and a per-element ::after
  // misses scrolled containers like the phone commit graph.
  const maskSel = [...(opts.mask ? MASK : []), ...opts.extraMask]
  if (opts.full && !opts.sel) {
    // grow the viewport to the page height ourselves (as a full-page shot does), so the masks are
    // measured in the layout that is captured: under mobile emulation the two differed by ~9px
    for (let i = 0, h = 0; i < 5; i++) {
      const sh = await page.evaluate(() => document.documentElement.scrollHeight)
      if (sh === h) break
      h = sh; await page.setViewportSize({ width: opts.w, height: h }); await page.waitForTimeout(200)
    }
  }
  await page.evaluate(sels => {
    // settle running transitions first (reveals are translated mid-flight), the way the shot's
    // animations:'disabled' will, so the boxes are measured in the final layout
    for (const a of document.getAnimations()) { try { a.effect?.getTiming().iterations === Infinity ? a.cancel() : a.finish() } catch {} }
    const host = document.createElement('div'); host.dataset.compare = 'mask'
    host.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none'
    const inFixed = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false }
    for (const el of document.querySelectorAll(sels.join(',') || ':not(*)')) {
      for (const r of el.getClientRects()) {
        if (!r.width || !r.height) continue
        const fixed = inFixed(el), b = document.createElement('div')
        b.style.cssText = `position:${fixed ? 'fixed' : 'absolute'};left:${r.left + (fixed ? 0 : scrollX)}px;top:${r.top + (fixed ? 0 : scrollY)}px;width:${r.width}px;height:${r.height}px;background:#ff00ff;z-index:2147483647`
        host.appendChild(b)
      }
    }
    document.documentElement.appendChild(host)
  }, maskSel)
  const mask = []
  const shotOpts = { path: file, animations: 'disabled', caret: 'hide', mask, maskColor: '#ff00ff', scale: 'css' }
  if (opts.sel) {
    const el = page.locator(opts.sel).first()
    if (!(await el.count())) throw new Error(`${url}: no element matches ${opts.sel}`)
    await el.scrollIntoViewIfNeeded()
    await page.waitForTimeout(150)
    await el.screenshot(shotOpts)
  } else {
    await page.screenshot({ ...shotOpts, fullPage: !!opts.full })
  }
  await ctx.close()
  return errors
}

// ---------------------------------------------------------------- run + diff
let oldErr, newErr
try {
  ;[oldErr, newErr] = await Promise.all([shoot(opts.old, join(outDir, 'old.png')), shoot(opts.new, join(outDir, 'new.png'))])
} catch (e) {
  console.error('compare failed:', e.message); await browser.close(); process.exit(2)
}
await browser.close()

const { readFileSync } = await import('node:fs')
const a = PNG.sync.read(readFileSync(join(outDir, 'old.png')))
const b = PNG.sync.read(readFileSync(join(outDir, 'new.png')))
const W = Math.max(a.width, b.width), H = Math.max(a.height, b.height)
/** pad to W x H; the padding is magenta so a size change always counts as a difference */
const pad = img => {
  if (img.width === W && img.height === H) return img.data
  const out = Buffer.alloc(W * H * 4)
  for (let i = 0; i < W * H; i++) out.set([255, 0, 255, 255], i * 4)
  for (let y = 0; y < img.height; y++) img.data.copy(out, y * W * 4, y * img.width * 4, (y + 1) * img.width * 4)
  return out
}
const diff = new PNG({ width: W, height: H })
const n = pixelmatch(pad(a), pad(b), diff.data, W, H, { threshold: opts.threshold, alpha: 0.25, diffColor: [255, 0, 0], aaColor: [255, 200, 0] })
writeFileSync(join(outDir, 'diff.png'), PNG.sync.write(diff))
const pct = (n / (W * H)) * 100
const sizeNote = a.width !== b.width || a.height !== b.height ? '  SIZE DIFFERS' : ''
console.log(`mismatch ${pct.toFixed(3)}% (${n.toLocaleString('en-US')} / ${(W * H).toLocaleString('en-US')} px)  old ${a.width}x${a.height}  new ${b.width}x${b.height}${sizeNote}  -> ${outDir}`)
for (const [k, errs] of [['old', oldErr], ['new', newErr]]) if (errs.length) console.log(`  ${k} page errors: ${errs.slice(0, 3).join(' | ')}`)
if (opts.fail != null && pct > opts.fail) process.exit(1)
