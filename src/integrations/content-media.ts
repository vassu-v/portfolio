// Checks the content, then runs syncMedia(), before dev and build (paths and naming: src/lib/media.ts), so images dropped into
// a post's or project's folder are on the site without any extra command. In dev it also watches
// content/ and re-syncs when an image is added or changed.
import type { AstroIntegration } from 'astro'
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, watch } from 'node:fs'
import { join, parse } from 'node:path'
import sharp from 'sharp'
import { CONTENT_DIR, IMAGE_EXT, MEDIA_DIR, type Kind } from '../lib/media'
// plain JS so it also runs on its own: npm run check:content
import { checkContent } from '../../scripts/content-check.mjs'

const MAX_W = 1600

const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })

/** Write web copies of every content image into public/media. Skips files already up to date and
 *  removes copies whose source is gone. Returns how many images were (re)written. */
export async function syncMedia(log: (m: string) => void = () => {}): Promise<number> {
  const want = new Set<string>()
  let n = 0
  for (const kind of ['posts', 'projects', 'highlights'] as Kind[]) {
    const base = join(CONTENT_DIR, kind)
    if (!existsSync(base)) continue
    for (const src of walk(base).filter(f => IMAGE_EXT.test(f))) {
      const rel = src.slice(base.length + 1).replace(/\\/g, '/')
      const { dir, name } = parse(rel)
      const outDir = join(MEDIA_DIR, kind, dir)
      const out = join(outDir, name + '.webp'), th = join(outDir, name + '.th.webp'), sm = join(outDir, name + '.sm.webp')
      const og = join(outDir, name + '.og.jpg')
      want.add(out); want.add(th); want.add(sm); want.add(og)
      const t = statSync(src).mtimeMs
      if (existsSync(out) && existsSync(th) && statSync(out).mtimeMs >= t && statSync(th).mtimeMs >= t && existsSync(sm) && statSync(sm).mtimeMs >= t && existsSync(og) && statSync(og).mtimeMs >= t) continue
      mkdirSync(outDir, { recursive: true })
      const animated = /\.gif$/i.test(src)
      const meta = await sharp(src, { animated }).metadata()
      await sharp(src, { animated }).resize({ width: Math.min(meta.width ?? MAX_W, MAX_W), withoutEnlargement: true })
        .webp({ quality: 80, effort: 5, alphaQuality: 90 }).toFile(out)
      await sharp(src).resize(144, 144, { fit: 'cover' }).webp({ quality: 78 }).toFile(th)
      // small copy (400px wide) for images shown small, like the home Highlights cards
      await sharp(src).resize({ width: 400, withoutEnlargement: true }).webp({ quality: 78 }).toFile(sm)
      // link-preview copy: 1200x630 JPEG (every app shows JPEG; WebP fails on some), cropped to the busiest part
      await sharp(src).resize(1200, 630, { fit: 'cover', position: sharp.strategy.attention }).flatten({ background: '#0b0b0c' }).jpeg({ quality: 82, mozjpeg: true }).toFile(og)
      n++
      log(`media: ${kind}/${rel}`)
    }
  }
  if (existsSync(MEDIA_DIR)) for (const f of walk(MEDIA_DIR)) if (!want.has(f)) rmSync(f)
  return n
}

export function contentMedia(): AstroIntegration {
  return {
    name: 'content-media',
    hooks: {
      'astro:config:setup': async ({ command, logger }) => {
        // the content rules (scripts/content-check.mjs): errors stop a build, dev only reports them
        const { errors, warnings } = checkContent()
        warnings.forEach(w => logger.warn(w))
        errors.forEach(e => logger.error(e))
        if (errors.length && command === 'build') throw new Error(`${errors.length} content error(s), see above. Fix them (or run npm run check:content).`)
        const n = await syncMedia(m => logger.debug(m))
        logger.info(`${n} image(s) converted into public/media`)
        if (command !== 'dev') return
        let t: ReturnType<typeof setTimeout> | undefined
        watch(CONTENT_DIR, { recursive: true }, (_e, f) => {
          if (!f || !IMAGE_EXT.test(String(f))) return
          clearTimeout(t)
          t = setTimeout(() => { void syncMedia(m => logger.info(m)) }, 300)
        })
      },
    },
  }
}
