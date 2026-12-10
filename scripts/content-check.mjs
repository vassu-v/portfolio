#!/usr/bin/env node
// The content rules, as code. Runs before every build (src/integrations/content-media.ts) and on
// its own:   npm run check:content
// Errors stop the build (so nothing broken gets deployed); warnings are printed and let it through.
// In a draft (draft: true) every problem is only a warning, since drafts are never published.
// Field types and required fields are also enforced by the schemas in src/content.config.ts; this
// adds what a schema can't see: files on disk, alt text, cross-links, banned facts, leftovers.
//
// Banned words: the built-in list below, plus CONTENT_BANNED (comma-separated, e.g. set in the
// Cloudflare build settings) and a git-ignored content/.banned file (one term per line). Private
// terms (like a school name) go in those two, never in this public file.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parse as parseYaml } from 'yaml'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = join(ROOT, 'content')
const IMG = /\.(png|jpe?g|webp|gif|avif)$/i
const MAX_MB = 5

const BANNED = [
  [/\bfigma\b/i, 'Figma is not in the stack'],
  [/(\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/, 'looks like a phone number'],
  [/\b(grade|class|std\.?)\s*(1[0-2]|[6-9])(th)?\b/i, 'no grade or class anywhere'],
]
const extra = [...(process.env.CONTENT_BANNED ?? '').split(','),
  ...(existsSync(join(CONTENT, '.banned')) ? readFileSync(join(CONTENT, '.banned'), 'utf8').split(/\r?\n/) : [])]
  .map(s => s.trim()).filter(s => s && !s.startsWith('#'))
for (const t of extra) BANNED.push([new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), 'banned term'])

/** @returns {{ errors: string[], warnings: string[] }} */
export function checkContent() {
  const errors = [], warnings = []
  // a draft isn't published, so its problems are only warnings until draft: false
  const drafts = new Set()
  const err = (f, m) => (drafts.has(f) ? warnings : errors).push(`${f}: ${m}${drafts.has(f) ? ' (draft)' : ''}`)
  const warn = (f, m) => warnings.push(`${f}: ${m}`)
  const today = new Date().toISOString().slice(0, 10)
  const items = { posts: [], projects: [], highlights: [] }

  for (const [kind, file] of [['posts', 'post.md'], ['projects', 'project.md'], ['highlights', 'highlight.md']]) {
    const base = join(CONTENT, kind)
    if (!existsSync(base)) continue
    for (const slug of readdirSync(base)) {
      const dir = join(base, slug)
      if (!statSync(dir).isDirectory()) { if (!slug.startsWith('.')) err(`content/${kind}/${slug}`, `stray file: every ${kind.slice(0, -1)} is a folder with a ${file} inside`); continue }
      if (slug.startsWith('_')) continue
      const rel = `content/${kind}/${slug}/${file}`
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err(`content/${kind}/${slug}`, 'folder name is the URL: use lowercase-words-with-dashes')
      if (!existsSync(join(dir, file))) { err(`content/${kind}/${slug}`, `missing ${file}`); continue }
      const src = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n')
      const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
      if (!m) { err(rel, 'no frontmatter (the --- block at the top)'); continue }
      let fm
      try { fm = parseYaml(m[1]) ?? {} } catch (e) { err(rel, `frontmatter is not valid YAML: ${e.message.split('\n')[0]}`); continue }
      if (fm.draft) drafts.add(rel)
      items[kind].push({ slug, dir, rel, fm, body: m[2], kind })
    }
  }

  const used = new Map() // dir -> Set of file names referenced
  const ref = (it, name, what) => {
    if (!name || /^(https?:)?\//.test(name)) return
    const n = decodeURI(String(name)).replace(/^\.\//, '')
    if (!existsSync(join(it.dir, n))) err(it.rel, `${what} "${n}" is not in the folder`)
    else if (!IMG.test(n)) err(it.rel, `${what} "${n}" is not an image (png, jpg, webp, gif, avif)`)
    ;(used.get(it.dir) ?? used.set(it.dir, new Set()).get(it.dir)).add(n)
  }
  const bodyImages = it => {
    for (const mm of it.body.matchAll(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      ref(it, mm[2], 'image')
      if (!mm[1].trim()) err(it.rel, `image "${mm[2]}" needs alt text: ![what the image shows](${mm[2]})`)
    }
    if (/<img\b/.test(it.body)) err(it.rel, 'use ![alt](file) instead of an <img> tag')
  }
  const common = it => {
    const live = !it.fm.draft
    if (live && /\bTODO\b/.test(it.body + JSON.stringify(it.fm))) err(it.rel, 'still has TODO in it (finish it, or set draft: true)')
    const all = JSON.stringify(it.fm) + '\n' + it.body
    for (const [re, why] of BANNED) { const hit = all.match(re); if (hit) err(it.rel, `"${hit[0]}": ${why}`) }
    for (const mm of it.body.matchAll(/\]\((\/(blog|projects)\/([^/)#]+)\/?[^)]*)\)/g)) {
      const k = mm[2] === 'blog' ? 'posts' : 'projects'
      if (mm[3] !== 'tags' && !items[k].some(o => o.slug === mm[3])) err(it.rel, `link ${mm[1]} goes to a ${k.slice(0, -1)} that doesn't exist`)
    }
  }

  const titles = new Map()
  for (const p of items.posts) {
    const f = p.fm
    common(p); bodyImages(p)
    if (!f.title) err(p.rel, 'needs a title')
    if (!f.subtitle && !f.description) err(p.rel, 'needs a subtitle (it is also the Google/link-preview description)')
    else if (String(f.description || f.subtitle).length > 200) warn(p.rel, 'subtitle is over 200 characters; search results cut it around 160')
    const date = f.date instanceof Date ? f.date.toISOString().slice(0, 10) : String(f.date ?? '')
    if (!/^\d{4}-\d\d-\d\d$/.test(date)) err(p.rel, 'needs date: YYYY-MM-DD')
    else if (date > today && !f.draft) err(p.rel, `date ${date} is in the future: set draft: true until then`)
    if (f.hero) { ref(p, f.hero, 'hero'); if (!f.heroAlt) err(p.rel, 'hero needs heroAlt (describe the image)') }
    else warn(p.rel, 'no hero image: the post list and link previews will have no picture')
    if (!f.tags || (Array.isArray(f.tags) && !f.tags.length)) warn(p.rel, 'no tags')
    if (f.project && !items.projects.some(o => o.slug === f.project)) err(p.rel, `project: "${f.project}" doesn't exist in content/projects`)
    if (!f.external && p.body.trim().split(/\s+/).length < 80 && !f.draft) warn(p.rel, 'very short post (under 80 words)')
    const t = String(f.title ?? '').toLowerCase()
    if (titles.has(t)) err(p.rel, `same title as ${titles.get(t)}`); titles.set(t, p.rel)
  }

  const homeOrder = new Map()
  for (const p of items.projects) {
    const f = p.fm
    common(p); bodyImages(p)
    if (!f.title) err(p.rel, 'needs a title')
    if (!f.tagline && !f.description) err(p.rel, 'needs a tagline (it is also the Google/link-preview description)')
    for (const im of f.images ?? []) { ref(p, im?.src, 'images[].src'); if (!im?.alt) err(p.rel, `image "${im?.src}" needs alt`) }
    if (f.home) {
      if (f.draft) err(p.rel, 'a draft cannot be on the home page (remove home: or draft:)')
      if (!f.question) err(p.rel, 'home: needs a question (the line shown under the name on the home page)')
      const o = f.home.order
      if (!Number.isInteger(o) || o < 1) err(p.rel, 'home.order must be 1, 2, 3...')
      else if (homeOrder.has(o)) err(p.rel, `home.order ${o} is also used by ${homeOrder.get(o)}`)
      else homeOrder.set(o, p.rel)
      for (const k of f.home.links ?? []) if (!f.links?.[k]) err(p.rel, `home.links has "${k}" but links.${k} is not set`)
      if (!(f.images ?? []).length) warn(p.rel, 'on the home page with no images: the hover fan stays empty')
    }
  }
  if (!homeOrder.size) err('content/projects', 'no project has a home: block, so the home Work list would be empty')

  const hlOrder = new Map()
  for (const h of items.highlights) {
    const f = h.fm
    common(h); bodyImages(h)
    if (!f.meta) err(h.rel, 'needs meta (the event or issuer, and when)')
    if (!f.quote && !f.title) err(h.rel, 'needs a title (or a quote: block for a recommendation)')
    if (!f.quote && !h.body.trim()) err(h.rel, 'needs the card text as the body, under the --- block')
    if (f.quote && (!f.quote.text || !f.quote.by)) err(h.rel, 'quote needs text and by')
    if (f.image) { ref(h, f.image, 'image'); if (!f.imageAlt) err(h.rel, 'image needs imageAlt (describe the photo)') }
    if (f.href && /^\/(blog|projects)\//.test(f.href)) {
      const [, sec, slug] = f.href.match(/^\/(blog|projects)\/([^/]+)/) ?? []
      if (slug && !items[sec === 'blog' ? 'posts' : 'projects'].some(o => o.slug === slug)) err(h.rel, `href ${f.href} goes to a page that doesn't exist`)
    }
    if (!Number.isInteger(f.order) || f.order < 1) err(h.rel, 'order must be 1, 2, 3...')
    else if (hlOrder.has(f.order)) err(h.rel, `order ${f.order} is also used by ${hlOrder.get(f.order)}`)
    else hlOrder.set(f.order, h.rel)
  }

  // content/about/about.md: the hero paragraph + About section
  const ab = join(CONTENT, 'about', 'about.md')
  if (!existsSync(ab)) err('content/about/about.md', 'missing (the hero paragraph and the About section)')
  else {
    const src = readFileSync(ab, 'utf8').replace(/\r\n/g, '\n'), m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
    let fm = {}
    try { fm = m ? parseYaml(m[1]) ?? {} : {} } catch (e) { err('content/about/about.md', 'frontmatter is not valid YAML') }
    if (!fm.hero) err('content/about/about.md', 'needs hero: (the paragraph under the name)')
    const it = { rel: 'content/about/about.md', fm, body: m?.[2] ?? '', dir: join(CONTENT, 'about') }
    common(it)
    for (const p of items.projects) if (new RegExp(`\\b${p.fm.title?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(String(fm.hero ?? ''))) err(it.rel, `hero names a project (${p.fm.title}): keep the hero about you; name projects in the body`)
  }

  for (const it of [...items.posts, ...items.projects, ...items.highlights]) {
    const u = used.get(it.dir) ?? new Set()
    for (const f of readdirSync(it.dir)) {
      const p = join(it.dir, f)
      if (statSync(p).isFile() && IMG.test(f)) {
        if (!u.has(f)) warn(it.rel, `"${f}" is in the folder but not used`)
        if (statSync(p).size > MAX_MB * 1048576) warn(it.rel, `"${f}" is over ${MAX_MB} MB (it gets shrunk, but the repo keeps the original)`)
      }
    }
  }
  return { errors, warnings, counts: { posts: items.posts.length, projects: items.projects.length, highlights: items.highlights.length } }
}

// CLI
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { errors, warnings, counts } = checkContent()
  for (const w of warnings) console.log(`  warn  ${w}`)
  for (const e of errors) console.log(`  ERROR ${e}`)
  console.log(`content: ${counts.posts} posts, ${counts.projects} projects, ${counts.highlights} highlights, ${errors.length} error(s), ${warnings.length} warning(s)`)
  process.exit(errors.length ? 1 : 0)
}
