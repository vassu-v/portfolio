// Small square thumbnails for the phone post list (72px slots, 2x): public/img/blog/*.webp ->
// public/img/blog/th/*.webp. PostRow uses a thumb when one exists.   npm run thumbs
import sharp from 'sharp'
import { readdirSync, mkdirSync } from 'node:fs'
const SRC = 'public/img/blog', OUT = SRC + '/th'
mkdirSync(OUT, { recursive: true })
for (const f of readdirSync(SRC).filter(f => f.endsWith('.webp'))) {
  await sharp(`${SRC}/${f}`).resize(144, 144, { fit: 'cover' }).webp({ quality: 78, effort: 6 }).toFile(`${OUT}/${f}`)
  console.log('thumb', f)
}
