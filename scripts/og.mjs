#!/usr/bin/env node
// Link-preview card (Open Graph image, 1200x630) shown when someone pastes the site's URL into
// WhatsApp, LinkedIn, X, Slack, iMessage... Rendered from HTML with headless Chrome.
//
//   npm run og        writes public/og-image.png
//
// Same look as the site: near-black, Geist, one green accent, the cut-out portrait.
import { chromium } from 'playwright-core'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find(p => p && existsSync(p))
const photo = 'data:image/webp;base64,' + readFileSync(resolve(ROOT, 'public/img/me-cut.webp')).toString('base64')

// a quiet commit-map texture behind the portrait (deterministic, so the card never changes by itself)
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const cells = Array.from({ length: 13 * 26 }, () => { const r = rnd(); return r < .5 ? 0 : r < .75 ? 1 : r < .92 ? 2 : 3 })
const shade = ['rgba(255,255,255,.035)', 'rgba(57,211,83,.16)', 'rgba(57,211,83,.32)', 'rgba(57,211,83,.55)']

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0b0b0c;color:#ededed;font-family:Geist,system-ui,sans-serif;overflow:hidden;position:relative}
.grid{position:absolute;right:-20px;top:24px;display:grid;grid-template-columns:repeat(26,18px);gap:5px;
  -webkit-mask-image:radial-gradient(ellipse 60% 70% at 62% 50%,#000 30%,transparent 75%)}
.grid i{width:18px;height:18px;border-radius:4px}
.me{position:absolute;right:-10px;bottom:0;width:480px;height:480px;object-fit:cover}
.l{position:absolute;left:84px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}
.mk{margin-bottom:40px}
.mk b{display:block;width:40px;height:40px;border-radius:10px;background:#39d353;color:#06140a;font:900 30px/40px Arial,sans-serif;text-align:center}
h1{font-size:80px;font-weight:600;letter-spacing:-.045em;line-height:1}
.ln{font-size:31px;color:#a0a0a4;margin-top:22px;letter-spacing:-.01em}
.wk{font-size:22px;color:#5d5d62;margin-top:46px;line-height:1.5}
.ft{position:absolute;left:84px;bottom:52px;display:flex;gap:28px;font-size:21px;color:#5d5d62}
.ft span:first-child{color:#ededed;display:flex;align-items:center;gap:12px}
.ft span:first-child::before{content:'';width:11px;height:11px;border-radius:50%;background:#39d353;box-shadow:0 0 0 6px rgba(57,211,83,.18)}
</style></head><body>
<div class="grid">${cells.map(c => `<i style="background:${shade[c]}"></i>`).join('')}</div>
<img class="me" src="${photo}">
<div class="l">
  <div class="mk"><b>s</b></div>
  <h1>Shoryavardhaan</h1>
  <div class="ln">Student developer, Kolkata</div>
  <div class="wk">Buy4Chai · SarkarSathi · LiFi Mesh<br>Planning research on Zenodo</div>
</div>
<div class="ft"><span>Open for freelance work</span><span>${new URL(process.env.OG_HOST || 'https://shoryavardhaan.vercel.app').host}</span></div>
</body></html>`

const b = await chromium.launch({ executablePath: CHROME })
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } })
await pg.setContent(html, { waitUntil: 'networkidle' })
await pg.evaluate(() => document.fonts.ready)
await pg.screenshot({ path: resolve(ROOT, 'public/og-image.png') })
await b.close()
console.log('og: public/og-image.png')
