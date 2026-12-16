#!/usr/bin/env node
// Link-preview card (Open Graph image, 1200x630) shown when someone pastes the site's URL into
// WhatsApp, LinkedIn, X, Slack, iMessage... Rendered from HTML with headless Chrome.
//
//   npm run og        writes public/og-image.png
//
// Same look as the site: near-black, Geist, one green accent, the cut-out portrait over the real
// commit map. Re-run after `npm run build` to refresh the map.
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .find(p => p && existsSync(p))
const photo = 'data:image/webp;base64,' + readFileSync(resolve(ROOT, 'public/img/me-cut.webp')).toString('base64')

// The background is the real commit map (public/data/github.json, refreshed by every build):
// the last year as two half-years stacked, 27 weeks x 14 days, so it fills the whole card.
const gh = JSON.parse(readFileSync(resolve(ROOT, 'public/data/github.json'), 'utf8'))
const days = gh.days.slice(-27 * 14)
const pad = Array(27 * 14 - days.length).fill(null)
const all = [...pad, ...days]
const half = [all.slice(0, 27 * 7), all.slice(27 * 7)]
// grid-auto-flow: column, 14 rows: column w holds week w of the first half, then week w of the second
const cells = []
for (let w = 0; w < 27; w++) for (const h of half) for (let d = 0; d < 7; d++) cells.push(h[w * 7 + d])
const shade = ['rgba(255,255,255,.04)', '#0e4429', '#006d32', '#26a641', '#39d353']

// What the card says: the name, one line, and what I actually do (kept in step with the site's copy).
const DOES = ['Websites', 'Web apps', 'AI tools', 'Hardware prototypes']

const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0b0b0c;color:#ededed;font-family:Geist,system-ui,sans-serif;overflow:hidden;position:relative}
.map{position:absolute;left:-14px;top:-12px;display:grid;grid-auto-flow:column;grid-template-rows:repeat(14,38px);gap:7px}
.map i{width:38px;height:38px;border-radius:9px}
/* keep the text side quiet: the map shows fully behind the portrait and fades toward the words */
.fade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,11,12,.25) 0%,rgba(11,11,12,.4) 40%,rgba(11,11,12,.86) 53%,rgba(11,11,12,.8) 100%)}
.me{position:absolute;left:-30px;bottom:0;width:560px;height:560px;object-fit:cover}
.r{position:absolute;left:575px;top:0;bottom:0;right:60px;display:flex;flex-direction:column;justify-content:center}
h1{font-size:60px;font-weight:600;letter-spacing:-.04em;line-height:1.04}
h1 span{color:#6b6b70}
.p{margin-top:38px;display:flex;flex-wrap:wrap;gap:10px}
.p b{font-weight:500;font-size:22px;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(11,11,12,.6);color:#c4c4c8}
</style></head><body>
<div class="map">${cells.map(d => `<i style="background:${d ? shade[d.l] : shade[0]}"></i>`).join('')}</div>
<div class="fade"></div>
<img class="me" src="${photo}">
<div class="r">
  <h1>Shoryavardhaan<br><span>builds things people actually use.</span></h1>
  <div class="p">${DOES.map(t => `<b>${t}</b>`).join('')}</div>
</div>
</body></html>`

const b = await chromium.launch({ executablePath: CHROME })
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } })
await pg.setContent(html, { waitUntil: 'networkidle' })
await pg.evaluate(() => document.fonts.ready)
// palette PNG: about a third of the raw screenshot's size, same look
await sharp(await pg.screenshot()).png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 }).toFile(resolve(ROOT, 'public/og-image.png'))
await b.close()
console.log('og: public/og-image.png')
