// Convert every PNG/JPEG under public/img to WebP (and delete the original), then rewrite references
// in src/ and public/*.txt. Safe to re-run: it only touches images that are not WebP yet.
//   npm run images
import sharp from 'sharp'
import { readdirSync, statSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import { join, extname, relative } from 'node:path'

const IMG = 'public/img'
// display-size caps (px wide); anything else is capped at 1600
const CAP = { 'me.png': 156 }
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })

const renamed = []
for (const file of walk(IMG).filter(f => /\.(png|jpe?g)$/i.test(f))) {
  const name = file.split(/[\\/]/).pop()
  const out = file.slice(0, -extname(file).length) + '.webp'
  const before = statSync(file).size
  const img = sharp(file)
  const { width } = await img.metadata()
  const cap = CAP[name] ?? 1600
  await img.resize({ width: Math.min(width, cap), withoutEnlargement: true })
    .webp({ quality: name === 'me-pagdi.jpg' ? 88 : 80, effort: 6, alphaQuality: 90 })
    .toFile(out)
  unlinkSync(file)
  const from = '/' + relative('public', file).replace(/\\/g, '/'), to = from.slice(0, -extname(from).length) + '.webp'
  renamed.push([from, to, name, to.split('/').pop()])
  console.log(`${from}  ${(before / 1024) | 0} KB -> ${(statSync(out).size / 1024) | 0} KB`)
}

// rewrite references: full paths, and bare file names (e.g. imgs: ['buy4chai_live.png'] in src/data/work.ts)
const targets = [...walk('src'), ...walk('public').filter(f => /\.(txt|xml|json|webmanifest)$/.test(f)), ...walk('scripts').filter(f => f.endsWith('.mjs') && !f.endsWith('optimize-images.mjs'))]
  .filter(f => /\.(astro|ts|tsx|md|mdx|css|json|txt|xml|webmanifest|mjs)$/.test(f))
for (const f of targets) {
  let s = readFileSync(f, 'utf8'), t = s
  for (const [from, to, n, nn] of renamed) { t = t.split(from).join(to); t = t.split(`'${n}'`).join(`'${nn}'`).split(`"${n}"`).join(`"${nn}"`) }
  if (t !== s) { writeFileSync(f, t); console.log('updated', f) }
}
