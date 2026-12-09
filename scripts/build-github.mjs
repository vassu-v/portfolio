// Build-time cache of the GitHub contribution calendar, used by the home page
// only when the live fetch fails. Source: github.com's own calendar page,
// falling back to the public jogruber proxy. Never fails the build: if both
// sources are down it keeps the previous cache.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'

const USER = 'vassu-v'
const OUT = 'public/data/github.json'

async function fromGitHub() {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { signal: AbortSignal.timeout(15000) })).text()
  const level = new Map(), count = new Map()
  for (const m of html.matchAll(/data-date="(\d{4}-\d\d-\d\d)" id="([^"]+)"[^>]*data-level="(\d)"/g)) level.set(m[2], [m[1], +m[3]])
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = /^(\d[\d,]*) contribution/.exec(m[2].trim())
    count.set(m[1], n ? +n[1].replace(/,/g, '') : 0)
  }
  const days = [...level].map(([id, [d, l]]) => ({ d, c: count.get(id) ?? 0, l })).sort((a, b) => a.d.localeCompare(b.d))
  if (days.length < 300) throw new Error('calendar not found in page')
  return days
}

async function fromProxy() {
  const j = await (await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { signal: AbortSignal.timeout(15000) })).json()
  return j.contributions.map(x => ({ d: x.date, c: x.count, l: x.level }))
}

let days, source
for (const [name, fn] of [['github.com', fromGitHub], ['jogruber proxy', fromProxy]]) {
  try { days = await fn(); source = name; break } catch (e) { console.warn(`github: ${name} failed (${e.message})`) }
}
if (!days) {
  console.warn(existsSync(OUT) ? 'github: keeping previous cache' : 'github: no data and no cache; the home page will show an empty map')
} else {
  const total = days.reduce((s, x) => s + x.c, 0)
  mkdirSync('public/data', { recursive: true })
  writeFileSync(OUT, JSON.stringify({ user: USER, total, updated: new Date().toISOString(), days }) + '\n')
  console.log(`github: ${days.length} days, ${total} contributions (from ${source}) -> ${OUT}`)
}
