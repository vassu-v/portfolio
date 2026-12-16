// Content media: every post and project is a folder (content/posts/<slug>/post.md,
// content/projects/<slug>/project.md) and its images sit right next to the .md file.
// At dev/build start, syncMedia() (integrations/content-media.ts) turns those images into web copies
// under public/media/ (generated, git-ignored): <name>.webp capped at 1600px wide, plus a 144px
// square <name>.th.webp for post lists.
// In Markdown and frontmatter you write the plain file name ("cover.jpg", "./shot.png"); mediaUrl()
// maps it to "/media/<kind>/<slug>/<name>.webp". Root paths ("/img/...") and URLs pass through.
import { join, parse } from 'node:path'

export type Kind = 'posts' | 'projects' | 'highlights'
export const CONTENT_DIR = join(process.cwd(), 'content')
export const MEDIA_DIR = join(process.cwd(), 'public', 'media')
export const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)$/i

/** "cover.jpg" -> "/media/posts/<slug>/cover.webp"; "/img/x.png" and "https://..." unchanged. */
export function mediaUrl(kind: Kind, slug: string, ref: string | null | undefined): string | null {
  if (!ref) return null
  if (/^(https?:)?\//.test(ref)) return ref
  const { dir, name } = parse(ref.replace(/^\.\//, ''))
  return `/media/${kind}/${slug}/${dir ? dir + '/' : ''}${name}.webp`
}

/** The small square copy of a /media/ image (post-list thumbnails); other paths unchanged. */
export const thumbUrl = (url: string | null): string | null => url?.startsWith('/media/') ? url.replace(/\.webp$/, '.th.webp') : url
/** The 400px-wide copy of a /media/ image (content-media writes it next to the full one). */
export const smallUrl = (url: string | null): string | null => url?.startsWith('/media/') ? url.replace(/\.webp$/, '.sm.webp') : url

/** content/<kind>/<slug>/... -> { kind, slug }, for resolving images inside a Markdown body. */
export function ownerOf(file: string | undefined): { kind: Kind; slug: string } | null {
  const m = file?.replace(/\\/g, '/').match(/\/content\/(posts|projects|highlights)\/([^/]+)\//)
  return m ? { kind: m[1] as Kind, slug: m[2]! } : null
}
