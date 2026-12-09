// Intrinsic size of an image in public/ (for width/height attributes), read at build time.
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { imageSize } from 'image-size'

export interface Size { w: number; h: number }
const PUBLIC = join(process.cwd(), 'public')
const cache = new Map<string, Size | null>()

/** Size of a root-relative public image ("/img/x.png"); null for remote or missing files. */
export function imgSize(url: string | null | undefined): Size | null {
  if (!url || /^https?:/.test(url)) return null
  const hit = cache.get(url)
  if (hit !== undefined) return hit
  const file = join(PUBLIC, decodeURI(url.split('?')[0]!))
  let r: Size | null = null
  if (existsSync(file)) {
    try { const s = imageSize(readFileSync(file)); if (s.width && s.height) r = { w: s.width, h: s.height } } catch { r = null }
  } else console.warn(`  ! image not found: ${url}`)
  cache.set(url, r)
  return r
}

/** `{ width, height }` props for an <img>, or {} when unknown. */
export const dims = (url: string | null | undefined): { width?: number; height?: number } => {
  const s = imgSize(url)
  return s ? { width: s.w, height: s.h } : {}
}
