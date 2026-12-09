// Builds the blog and the projects pages from Markdown.
//
//   content/posts/<slug>.md     -> public/blog/<slug>/index.html, public/blog/index.html,
//                                  public/blog/tags/**, public/blog/feed.xml, public/blog/search.json,
//                                  public/data/posts.json
//   content/projects/<slug>.md  -> public/projects/<slug>/index.html, public/projects/index.html,
//                                  public/data/projects.json
//
// Shared look and behaviour live in public/site/pages.css and public/site/pages.js (hand-written).
// Run: npm run build:content          (add --drafts to also render draft: true posts)
// Safe to rerun. It only writes and deletes files it generated itself, tracked in content/.generated.json.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, rmdirSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import MarkdownIt from 'markdown-it'
import footnote from 'markdown-it-footnote'
import container from 'markdown-it-container'
import deflist from 'markdown-it-deflist'
import { parse as parseYaml } from 'yaml'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUB = join(ROOT, 'public')
const CONTENT = join(ROOT, 'content')
const MANIFEST = join(CONTENT, '.generated.json')
const SITE = 'https://shoryavardhaan.vercel.app'
const AUTHOR = 'Shoryavardhaan'
const SHOW_DRAFTS = process.argv.includes('--drafts')
const DEFAULT_OG = '/og-image.png'
const CAL = 'https://cal.com/shoryavardhaan/30min?overlayCalendar=true'

/* ---------------------------------------------------------------- utils */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const slugify = s => String(s).toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const abs = u => !u ? u : /^https?:/.test(u) ? u : SITE + u
const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 8)
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const fmtDate = (iso, precision = 'day') => {
  const [y, m, d] = iso.split('-').map(Number)
  return precision === 'month' ? `${MON[m - 1]} ${y}` : `${d} ${MON[m - 1]} ${y}`
}
const stripHtml = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/\s+/g, ' ').trim()
const clip = (s, n = 160) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,.;:]$/, '') + '…'
const asList = v => v == null ? [] : Array.isArray(v) ? v.map(String) : [String(v)]

function readDoc(file) {
  const raw = readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`${relative(ROOT, file)}: missing frontmatter`)
  let data
  try { data = parseYaml(m[1]) || {} } catch (e) { throw new Error(`${relative(ROOT, file)}: bad frontmatter: ${e.message}`) }
  return { data, body: m[2] }
}

/* image size from the file header (jpeg / png / webp / gif) for width/height attributes */
const sizeCache = new Map()
function imgSize(url) {
  if (!url || /^https?:/.test(url)) return null
  if (sizeCache.has(url)) return sizeCache.get(url)
  const f = join(PUB, decodeURI(url.split('?')[0]))
  let r = null
  if (existsSync(f)) {
    const b = readFileSync(f)
    try {
      if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') r = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
      else if (b.toString('ascii', 0, 3) === 'GIF') r = { w: b.readUInt16LE(6), h: b.readUInt16LE(8) }
      else if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
        const k = b.toString('ascii', 12, 16)
        if (k === 'VP8 ') r = { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff }
        else if (k === 'VP8L') { const n = b.readUInt32LE(21); r = { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 } }
        else if (k === 'VP8X') r = { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 }
      } else if (b[0] === 0xff && b[1] === 0xd8) {
        let i = 2
        while (i < b.length) {
          if (b[i] !== 0xff) { i++; continue }
          const mk = b[i + 1]
          if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) { r = { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }; break }
          i += 2 + b.readUInt16BE(i + 2)
        }
      }
    } catch { r = null }
  } else console.warn(`  ! image not found: ${url}`)
  sizeCache.set(url, r)
  return r
}
const dims = url => { const s = imgSize(url); return s ? ` width="${s.w}" height="${s.h}"` : '' }

/* ---------------------------------------------------------------- icons */
const ARW = '<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'
const BACK = '<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>'
const NEXT = '<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'
const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>'
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'

/* ---------------------------------------------------------------- markdown */
let highlighter = null
async function prepareHighlighter(sources) {
  const langs = new Set()
  for (const s of sources) for (const m of s.matchAll(/^(?:```|~~~)\s*([\w+#-]+)/gm)) langs.add(m[1].toLowerCase())
  if (!langs.size) return
  const { createHighlighter, bundledLanguages } = await import('shiki')
  const ok = [...langs].filter(l => l in bundledLanguages)
  highlighter = await createHighlighter({ themes: ['github-light', 'github-dark'], langs: ok })
}

function makeMd() {
  const md = new MarkdownIt({
    html: true, linkify: false, typographer: false,
    highlight(code, lang) {
      const l = (lang || '').toLowerCase()
      if (highlighter && highlighter.getLoadedLanguages().includes(l))
        return highlighter.codeToHtml(code, { lang: l, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false })
      return `<pre class="shiki"><code>${esc(code)}</code></pre>`
    },
  })
  md.use(footnote).use(deflist)
  md.use(container, 'pull', { render: (t, i) => t[i].nesting === 1 ? '<blockquote class="pull">\n' : '</blockquote>\n' })
  md.use(container, 'note', { render: (t, i) => t[i].nesting === 1 ? '<aside class="note">\n' : '</aside>\n' })

  // heading ids, collected into env.toc; images alone in a paragraph become figures
  md.core.ruler.push('site', state => {
    const env = state.env, used = new Set()
    env.toc = []
    const tk = state.tokens
    for (let i = 0; i < tk.length; i++) {
      const t = tk[i]
      if (t.type === 'heading_open' && (t.tag === 'h2' || t.tag === 'h3')) {
        const text = tk[i + 1].children.filter(c => c.type === 'text' || c.type === 'code_inline').map(c => c.content).join('')
        let id = slugify(text) || 'section', n = 2
        while (used.has(id)) id = `${slugify(text)}-${n++}`
        used.add(id); t.attrSet('id', id)
        env.toc.push({ id, text, level: +t.tag[1] })
      }
      if (t.type === 'paragraph_open' && tk[i + 1]?.type === 'inline') {
        const kids = tk[i + 1].children.filter(c => !(c.type === 'text' && !c.content.trim()) && c.type !== 'softbreak')
        if (kids.length === 1 && kids[0].type === 'image') { t.hidden = true; tk[i + 2].hidden = true; kids[0].meta = { figure: true } }
      }
    }
  })
  const r = md.renderer.rules
  r.heading_open = (t, i) => {
    const id = t[i].attrGet('id')
    return id ? `<${t[i].tag} id="${id}"><a class="anc" href="#${id}" aria-label="Link to this section" data-cur="link">#</a>` : `<${t[i].tag}>`
  }
  r.image = (t, i, opts, env, self) => {
    const tok = t[i], src = tok.attrGet('src'), alt = self.renderInlineAsText(tok.children, opts, env), title = tok.attrGet('title')
    const img = `<img src="${esc(src)}" alt="${esc(alt)}"${dims(src)} loading="lazy" decoding="async">`
    if (!tok.meta?.figure) return img
    return `<figure class="fig" data-zoom>${img}${title ? `<figcaption>${md.renderInline(title)}</figcaption>` : ''}</figure>`
  }
  const linkOpen = r.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o))
  r.link_open = (t, i, o, e, s) => {
    const href = t[i].attrGet('href') || ''
    if (/^https?:/.test(href) && !href.startsWith(SITE)) { t[i].attrSet('target', '_blank'); t[i].attrSet('rel', 'noopener'); t[i].attrSet('data-cur', 'open') }
    else if (!href.startsWith('#')) t[i].attrSet('data-cur', href.startsWith('/blog') ? 'read' : 'open')
    return linkOpen(t, i, o, e, s)
  }
  const fence = r.fence
  r.fence = (...a) => `<div class="code">${fence(...a)}<button class="cpy" type="button" data-cur="copy">Copy</button></div>\n`
  r.table_open = () => '<div class="tbl"><table>\n'
  r.table_close = () => '</table></div>\n'
  r.footnote_caption = (t, i) => String(t[i].meta.id + 1) + (t[i].meta.subId > 0 ? `:${t[i].meta.subId}` : '')
  r.footnote_block_open = () => '<section class="footnotes" aria-label="Footnotes"><ol>\n'
  r.footnote_block_close = () => '</ol></section>\n'
  r.footnote_anchor = (t, i, o, env, self) => {
    let id = self.rules.footnote_anchor_name(t, i, o, env, self)
    if (t[i].meta.subId > 0) id += `:${t[i].meta.subId}`
    return ` <a href="#fnref${id}" class="fn-back" aria-label="Back to the text">↩</a>`
  }
  return md
}
const md = makeMd()
const render = src => { const env = {}; const html = md.render(src, env); return { html, toc: env.toc } }

/* ---------------------------------------------------------------- output bookkeeping */
const written = new Set()
let changed = 0
function out(rel, content) {
  const file = join(PUB, rel)
  written.add(rel.split(sep).join('/'))
  if (existsSync(file) && readFileSync(file, 'utf8') === content) return
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
  changed++
}
function cleanStale() {
  let prev = []
  try { prev = JSON.parse(readFileSync(MANIFEST, 'utf8')) } catch {}
  let removed = 0
  for (const rel of prev) {
    if (written.has(rel)) continue
    const f = join(PUB, rel)
    if (existsSync(f)) { rmSync(f); removed++ }
    // drop now-empty folders up to (not including) public/
    let d = dirname(f)
    while (d.startsWith(PUB) && d !== PUB && existsSync(d) && !readdirSync(d).length) { rmdirSync(d); d = dirname(d) }
  }
  writeFileSync(MANIFEST, JSON.stringify([...written].sort(), null, 1) + '\n')
  return removed
}

/* ---------------------------------------------------------------- page shell */
const asset = f => `/site/${f}?v=${hash(readFileSync(join(PUB, 'site', f), 'utf8'))}`
const rootHtml = readFileSync(join(ROOT, 'index.html'), 'utf8')
const FAVICON = (rootHtml.match(/<link rel="icon"[^>]*>/) || ['<link rel="icon" href="/favicon.svg">'])[0]

function layout({ path, title, description, image, imageAlt, type = 'website', active, main, bodyAttrs = '', head = '', reading = '', published, modified, tags = [] }) {
  const url = SITE + path, og = abs(image || DEFAULT_OG)
  const nav = [['blog', '/blog/', 'read'], ['projects', '/projects/', 'open']]
    .map(([n, h, c]) => `<a href="${h}" data-cur="${c}"${active === n ? ' aria-current="page"' : ''}>${n}</a>`).join('')
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="${AUTHOR}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
${imageAlt ? `<meta property="og:image:alt" content="${esc(imageAlt)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
${published ? `<meta property="article:published_time" content="${published}">\n` : ''}${modified ? `<meta property="article:modified_time" content="${modified}">\n` : ''}${tags.map(t => `<meta property="article:tag" content="${esc(t)}">\n`).join('')}<meta name="theme-color" content="#0b0b0c">
${FAVICON}
<link rel="alternate" type="application/rss+xml" title="${AUTHOR} · Writing" href="/blog/feed.xml">
<script>document.documentElement.dataset.theme=localStorage.getItem('v4.theme')||'dark';document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset('pages.css')}">
${head}</head>
<body${bodyAttrs}>
<canvas id="crt" aria-hidden="true"></canvas><div class="crt-fx" aria-hidden="true"></div>
<div id="cur" aria-hidden="true"><svg class="arrow" viewBox="0 0 22 24"><path d="M3 2 L3 19.5 L7.8 15.1 L11.2 22.4 L14.6 20.9 L11.3 13.7 L17.8 13.4 Z" fill="var(--green)" stroke="var(--bg)" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="tag" id="curTag">shorya</span></div>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap pills">
  <nav class="pill nav" aria-label="Site"><a href="/" class="logo" data-cur="home">shorya</a>${nav}${reading}</nav>
  <div class="pill"><button id="theme" type="button" aria-label="Toggle theme" data-cur="theme">◐</button></div>
</div></header>
${reading ? '<div class="readbar" id="readbar" aria-hidden="true"></div>\n' : ''}<main id="main">
${main}
</main>
<footer class="wrap"><span>Shoryavardhaan · Kolkata, <span id="clk"></span></span><span class="fl"><a href="/blog/feed.xml" data-cur="rss">RSS</a><span>curl shoryavardhaan.vercel.app</span></span></footer>
<script src="${asset('pages.js')}" defer></script>
</body>
</html>
`
}
const chip = (label, href, cur = 'filter') => `<a class="chip" href="${href}" data-cur="${cur}">${esc(label)}</a>`

/* ================================================================ BLOG */
function loadPosts() {
  const dir = join(CONTENT, 'posts')
  return readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => {
    const { data: d, body } = readDoc(join(dir, f))
    const slug = d.slug || f.replace(/\.md$/, '')
    for (const k of ['title', 'date']) if (!d[k]) throw new Error(`content/posts/${f}: "${k}" is required`)
    const date = String(d.date).slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`content/posts/${f}: date must be YYYY-MM-DD`)
    const { html, toc } = render(body)
    const text = stripHtml(html.replace(/<a class="anc"[^>]*>#<\/a>/g, ''))
    const words = text.split(/\s+/).filter(Boolean).length
    const tags = asList(d.tags)
    const hero = d.hero || null
    return {
      slug, title: String(d.title), subtitle: d.subtitle ? String(d.subtitle) : '',
      description: String(d.description || d.subtitle || clip(text)),
      date, precision: d.datePrecision === 'month' ? 'month' : 'day', dateLabel: fmtDate(date, d.datePrecision),
      updated: d.updated ? String(d.updated).slice(0, 10) : null,
      category: d.category ? String(d.category) : 'Notes', tags,
      hero, heroAlt: d.heroAlt || '', heroCaption: d.heroCaption || '',
      draft: !!d.draft, featured: !!d.featured,
      external: d.external || null, platform: d.platform || (d.external ? new URL(d.external).hostname.replace(/^www\./, '') : null),
      project: d.project || null, keywords: asList(d.keywords),
      readMinutes: d.readMinutes ? +d.readMinutes : Math.max(1, Math.ceil(words / 220)),
      words, html, toc, text,
      showToc: d.toc != null ? !!d.toc : toc.filter(h => h.level === 2).length >= 3 && words > 700,
      url: `/blog/${slug}/`,
    }
  }).filter(p => SHOW_DRAFTS || !p.draft).sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

function relatedPosts(p, all) {
  const tags = new Set(p.tags), kw = new Set(p.keywords)
  return all.filter(o => o !== p).map((o, i) => ({ o, i, s: o.tags.filter(t => tags.has(t)).length * 3 + (o.category === p.category ? 2 : 0) + o.keywords.filter(k => kw.has(k)).length }))
    .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map(x => x.o)
}

const postMeta = p => `${esc(p.dateLabel)}<i class="sep"></i>${p.external ? `${p.readMinutes} min · on ${esc(p.platform)}` : `${p.readMinutes} min read`}`

function postRow(p) {
  const s = [p.title, p.subtitle, p.category, ...p.tags, ...p.keywords].join(' ').toLowerCase()
  const hs = p.hero ? imgSize(p.hero) : null
  return `<li><a class="pr" href="${p.url}" data-cur="read" data-cat="${esc(slugify(p.category))}" data-tags="${esc(p.tags.map(slugify).join(' '))}" data-slug="${p.slug}" data-s="${esc(s)}"${p.hero ? ` data-hero="${esc(p.hero)}"${hs ? ` data-ar="${(hs.w / hs.h).toFixed(3)}"` : ''}` : ''}>
    <span class="d">${esc(p.dateLabel)}</span>
    <span class="tx"><span class="t">${esc(p.title)}</span><span class="s">${esc(p.subtitle)}</span><span class="snip" hidden></span></span>
    <span class="m">${p.external ? esc(p.platform) : `${p.readMinutes} min`}${ARW}</span>
    ${p.hero ? `<img class="th" src="${esc(p.hero)}" alt=""${dims(p.hero)} loading="lazy" decoding="async">` : ''}
  </a></li>`
}
function postList(posts) {
  const years = [...new Set(posts.map(p => p.date.slice(0, 4)))]
  return years.map(y => `<section class="yr" data-year="${y}"><h2 class="yh">${y}</h2><ol class="plist">${posts.filter(p => p.date.startsWith(y)).map(postRow).join('\n')}</ol></section>`).join('\n')
}
function tagCounts(posts) {
  const m = new Map()
  posts.forEach(p => p.tags.forEach(t => m.set(t, (m.get(t) || 0) + 1)))
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

function blogIndex(posts) {
  const cats = [...new Set(posts.map(p => p.category))]
  const main = `<div class="wrap">
  <section class="ph">
    <h1 class="rv">Writing</h1>
    <p class="sub rv">Notes from building things, and the questions behind them.</p>
  </section>
  <div class="ctl rv">
    <label class="search" data-cur="type">${SEARCH}<input id="q" type="search" placeholder="Search" aria-label="Search posts" autocomplete="off" spellcheck="false"><kbd>/</kbd></label>
    <div class="seg" role="group" aria-label="Filter by category"><span class="thumb" aria-hidden="true"></span><button type="button" class="on" data-c="" aria-pressed="true" data-cur="filter">All</button>${cats.map(c => `<button type="button" data-c="${esc(slugify(c))}" aria-pressed="false" data-cur="filter">${esc(c)}</button>`).join('')}</div>
  </div>
  <div class="active-tag" id="activeTag" hidden></div>
  <div class="posts rv" id="posts">
${postList(posts)}
  </div>
  <p class="empty" id="empty" hidden>Nothing here matches <b id="emptyQ"></b>. <button type="button" id="reset" data-cur="reset">Show everything</button></p>
  <section class="topics rv"><h2>Topics</h2><div class="chips">${tagCounts(posts).map(([t, n]) => `<a class="chip" href="/blog/tags/${slugify(t)}/" data-tag="${slugify(t)}" data-cur="filter">${esc(t)}<span>${n}</span></a>`).join('')}</div></section>
</div>
<div class="peek" id="peek" aria-hidden="true"><div class="pk"><img alt=""></div></div>`
  return layout({ path: '/blog/', title: `Writing · ${AUTHOR}`, description: 'Essays on building, money, AI and starting early, from a student developer in Kolkata.', active: 'blog', main, bodyAttrs: ' data-page="blog-index"' })
}

function tagPage(tag, posts) {
  const main = `<div class="wrap">
  <section class="ph">
    <a class="back rv" href="/blog/" data-cur="back">${BACK}Writing</a>
    <h1 class="rv">${esc(tag)}</h1>
    <p class="sub rv">${posts.length} ${posts.length === 1 ? 'post' : 'posts'} tagged ${esc(tag)}.</p>
  </section>
  <div class="posts rv">
${postList(posts)}
  </div>
  <p class="alltags rv"><a href="/blog/tags/" data-cur="open">All topics${NEXT}</a></p>
</div>
<div class="peek" id="peek" aria-hidden="true"><div class="pk"><img alt=""></div></div>`
  return layout({ path: `/blog/tags/${slugify(tag)}/`, title: `${tag} · Writing · ${AUTHOR}`, description: `Posts about ${tag} by ${AUTHOR}.`, active: 'blog', main, bodyAttrs: ' data-page="blog-list"' })
}
function tagsIndex(posts) {
  const main = `<div class="wrap">
  <section class="ph">
    <a class="back rv" href="/blog/" data-cur="back">${BACK}Writing</a>
    <h1 class="rv">Topics</h1>
  </section>
  <ul class="tagidx rv">${tagCounts(posts).map(([t, n]) => `<li><a href="/blog/tags/${slugify(t)}/" data-cur="open"><span>${esc(t)}</span><span class="n">${n}</span></a></li>`).join('')}</ul>
</div>`
  return layout({ path: '/blog/tags/', title: `Topics · Writing · ${AUTHOR}`, description: `Every topic ${AUTHOR} writes about.`, active: 'blog', main, bodyAttrs: ' data-page="blog-list"' })
}

function tocList(toc) {
  return `<ol>${toc.map(h => `<li class="l${h.level}"><a href="#${h.id}" data-cur="jump">${esc(h.text)}</a></li>`).join('')}</ol>`
}

function postPage(p, i, posts, projectsBySlug) {
  const newer = posts[i - 1], older = posts[i + 1], rel = relatedPosts(p, posts)
  const hs = p.hero ? imgSize(p.hero) : null
  const tall = hs && hs.h / hs.w > 0.9
  const ext = p.external ? `<div class="extnote"><p>This is the short version. The full piece is on ${esc(p.platform)}.</p><a class="btn solid" href="${esc(p.external)}" target="_blank" rel="noopener" data-cur="open">Read on ${esc(p.platform)}${ARW}</a></div>` : ''
  const proj = p.project && projectsBySlug.get(p.project)
  const toc = p.showToc ? p.toc.filter(h => h.level <= 3) : []
  const main = `<article class="post${toc.length ? ' has-toc' : ''}">
  <div class="ahead">
    <div class="crumbs rv"><a class="back" href="/blog/" data-cur="back">${BACK}Writing</a><a href="/blog/?c=${slugify(p.category)}" data-cur="filter">${esc(p.category)}</a></div>
    <h1 class="rv">${esc(p.title)}</h1>
    ${p.subtitle ? `<p class="sub rv">${esc(p.subtitle)}</p>` : ''}
    <div class="byline rv"><img src="/img/me.png" alt="" width="34" height="34"><span><b>Shoryavardhaan</b><span class="bm"><time datetime="${p.date}">${esc(p.dateLabel)}</time><i class="sep"></i>${p.external ? `excerpt · ${p.readMinutes} min on ${esc(p.platform)}` : `${p.readMinutes} min read`}</span></span></div>
    ${p.draft ? '<p class="draft">Draft, not published.</p>' : ''}
  </div>
  ${p.hero ? `<figure class="hero rv${tall ? ' tall' : ''}" data-zoom><img src="${esc(p.hero)}" alt="${esc(p.heroAlt)}"${dims(p.hero)} fetchpriority="high" decoding="async">${p.heroCaption ? `<figcaption>${esc(p.heroCaption)}</figcaption>` : ''}</figure>` : ''}
  <div class="body">
    ${toc.length ? `<aside class="toc" aria-label="Contents"><nav><p>Contents</p>${tocList(toc)}</nav></aside>
    <details class="mtoc"><summary data-cur="open">Contents${CHEV}</summary>${tocList(toc)}</details>` : ''}
    <div class="prose rv">
${p.html}
    </div>
    ${ext}
    ${proj ? `<a class="projlink" href="${proj.url}" data-cur="open"><span><small>The project</small><b>${esc(proj.title)}</b><span>${esc(proj.tagline)}</span></span>${NEXT}</a>` : ''}
    ${p.tags.length ? `<div class="endtags">${p.tags.map(t => chip(t, `/blog/tags/${slugify(t)}/`, 'topic')).join('')}</div>` : ''}
  </div>
  <section class="more">
    <h2>Keep reading</h2>
    <ul class="list">${rel.map(r => `<li><a href="${r.url}" data-cur="read"><span class="t">${esc(r.title)}<small>${esc(r.subtitle)}</small></span><span class="dt">${esc(r.dateLabel)}${ARW}</span></a></li>`).join('')}</ul>
    <nav class="pn" aria-label="Newer and older posts">
      ${newer ? `<a href="${newer.url}" rel="prev" data-cur="newer"><small>${BACK}Newer</small>${esc(newer.title)}</a>` : '<span></span>'}
      ${older ? `<a class="r" href="${older.url}" rel="next" data-cur="older"><small>Older${NEXT}</small>${esc(older.title)}</a>` : '<span></span>'}
    </nav>
  </section>
</article>`
  const reading = `<button type="button" class="rd" id="rd" aria-label="Back to top" data-cur="top" tabindex="-1"><span class="rt">${esc(p.title)}</span><i></i></button>`
  return layout({
    path: p.url, title: `${p.title} · ${AUTHOR}`, description: p.description, image: p.hero, imageAlt: p.heroAlt, type: 'article', active: 'blog',
    main, reading, published: p.date, modified: p.updated, tags: p.tags, bodyAttrs: ' data-page="post" data-crt="soft"',
  })
}

const absUrls = html => html.replace(/(href|src)="\/(?!\/)/g, `$1="${SITE}/`)
function feed(posts) {
  const items = posts.slice(0, 30).map(p => {
    const body = absUrls(p.html.replace(/<a class="anc"[^>]*>#<\/a>/g, '')) + (p.external ? `<p><a href="${esc(p.external)}">Read the full piece on ${esc(p.platform)}</a></p>` : '')
    return `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}${p.url}</link>
    <guid isPermaLink="true">${SITE}${p.url}</guid>
    <pubDate>${new Date(p.date + 'T09:00:00+05:30').toUTCString()}</pubDate>
    <category>${esc(p.category)}</category>${p.tags.map(t => `\n    <category>${esc(t)}</category>`).join('')}
    <description>${esc(p.subtitle || p.description)}</description>
    <content:encoded><![CDATA[${p.hero ? `<p><img src="${abs(p.hero)}" alt="${esc(p.heroAlt)}"></p>` : ''}${body.replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>
  </item>`
  }).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>${AUTHOR} · Writing</title>
  <link>${SITE}/blog/</link>
  <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Essays on building, money, AI and starting early, from a student developer in Kolkata.</description>
  <language>en</language>
  <lastBuildDate>${posts[0] ? new Date(posts[0].date + 'T09:00:00+05:30').toUTCString() : new Date(0).toUTCString()}</lastBuildDate>
${items}
</channel>
</rss>
`
}

/* ================================================================ PROJECTS */
const hire = `<div class="hire rv"><div><b>Need something like this built?</b><p>I'm open for freelance work: landing pages, UI, prototypes, hardware and software builds.</p></div><a class="btn solid" href="${CAL}" target="_blank" rel="noopener" data-cur="book">Book a call${ARW}</a></div>`
const STATUS = { shipped: 'Shipped', wip: 'In progress', parked: 'Parked' }
const LINKS = [['live', 'Live'], ['source', 'Source'], ['paper', 'Paper']]

function loadProjects() {
  const dir = join(CONTENT, 'projects')
  return readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => {
    const { data: d, body } = readDoc(join(dir, f))
    const slug = d.slug || f.replace(/\.md$/, '')
    if (!d.title) throw new Error(`content/projects/${f}: "title" is required`)
    const { html, toc } = render(body)
    const images = (d.images || []).map(im => {
      const s = imgSize(im.src)
      return { src: im.src, alt: im.alt || '', caption: im.caption || '', width: s?.w || null, height: s?.h || null }
    })
    const links = {}
    for (const [k] of LINKS) if (d.links?.[k]) links[k] = d.links[k]
    return {
      slug, title: String(d.title), tagline: d.tagline ? String(d.tagline) : '', question: d.question ? String(d.question) : '',
      year: d.year ? String(d.year) : null, period: d.period || null, role: d.role || null, status: d.status || null, license: d.license || null,
      stack: asList(d.stack), topics: asList(d.topics), links,
      stats: (d.stats || []).map(s => ({ value: String(s.value), label: String(s.label) })),
      images, featured: !!d.featured, order: d.order ?? 99, draft: !!d.draft,
      description: String(d.description || d.tagline || clip(stripHtml(html))),
      html, toc, url: `/projects/${slug}/`,
    }
  }).filter(p => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => (b.featured - a.featured) || (a.order - b.order) || a.title.localeCompare(b.title))
}

/* phosphor tile for projects without a screenshot: the CRT field, frozen, seeded by the slug */
function pixelArt(seedText) {
  let seed = [...seedText].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const C = 32, R = 20, ph = rnd() * 6.28, ph2 = rnd() * 6.28, cx = 6 + rnd() * 20, cy = 4 + rnd() * 12
  let rects = ''
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const u = x * .3, v = y * .3
    let f = Math.sin(u * 1.3 + ph) + Math.sin(v * 1.1 - ph2) + Math.sin((u + v) * .7 + ph * .5) + Math.sin(Math.hypot(x - cx, y - cy) * .27 - ph2)
    f = Math.pow((f + 4) / 8, 3.2) * (.82 + .18 * rnd())
    if (f < .05) continue
    rects += `<rect x="${x * 10 + 1.5}" y="${y * 10 + 1.5}" width="7" height="7" opacity="${Math.min(1, f * 1.5).toFixed(2)}"/>`
  }
  return `<svg class="px" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="currentColor">${rects}</g></svg>`
}

const stackChips = (stack, asButtons) => stack.map(s => asButtons
  ? `<button type="button" class="chip" data-stack="${esc(slugify(s))}" data-cur="filter">${esc(s)}</button>`
  : chip(s, `/projects/?stack=${slugify(s)}`)).join('')
const linkRow = p => LINKS.filter(([k]) => p.links[k]).map(([k, l]) => `<a href="${esc(p.links[k])}" target="_blank" rel="noopener" data-cur="${k}">${l}${ARW}</a>`).join('')
const when = p => [p.year, p.status ? STATUS[p.status] || p.status : null].filter(Boolean).join(' · ')

function caseRow(p) {
  const cover = p.images[0]
  return `<li class="case rv" data-stack="${esc(p.stack.map(slugify).join(' '))}">
    <div class="ct">
      ${p.year || p.period ? `<p class="yr">${esc(p.period || p.year)}</p>` : ''}
      <h3><a href="${p.url}" data-cur="open">${esc(p.title)}</a></h3>
      ${p.question ? `<p class="q">${esc(p.question)}</p>` : ''}
      <p class="tg">${esc(p.tagline)}</p>
      <div class="chips">${stackChips(p.stack, true)}</div>
      <div class="ln">${linkRow(p)}</div>
    </div>
    <div class="shot">${cover ? `<img src="${esc(cover.src)}" alt="${esc(cover.alt)}"${cover.width ? ` width="${cover.width}" height="${cover.height}"` : ''} loading="lazy" decoding="async">` : pixelArt(p.slug)}</div>
  </li>`
}
function sideCard(p, filterable = true) {
  return `<li class="sc${filterable ? ' rv' : ''}"${filterable ? ` data-stack="${esc(p.stack.map(slugify).join(' '))}"` : ''}>
    <div class="sh"><h3><a href="${p.url}" data-cur="open">${esc(p.title)}</a></h3>${p.status ? `<span class="status ${esc(p.status)}">${esc(STATUS[p.status] || p.status)}</span>` : p.year ? `<span class="status plain">${esc(p.year)}</span>` : ''}</div>
    <p>${esc(p.tagline)}</p>
    <div class="chips">${stackChips(p.stack, filterable)}</div>
    ${ARW}
  </li>`
}

function projectsIndex(projects) {
  const feat = projects.filter(p => p.featured), side = projects.filter(p => !p.featured)
  const freq = new Map()
  projects.forEach(p => p.stack.forEach(s => freq.set(s, (freq.get(s) || 0) + 1)))
  const top = [...freq].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const main = `<div class="wrap">
  <section class="ph">
    <h1 class="rv">Projects</h1>
    <p class="sub rv">Things people were told to cope without, and the side projects in between.</p>
  </section>
  <div class="ctl rv">
    <div class="seg" id="stackSeg" role="group" aria-label="Filter by stack"><span class="thumb" aria-hidden="true"></span><button type="button" class="on" data-stack="" aria-pressed="true" data-cur="filter">All</button>${top.map(([s]) => `<button type="button" data-stack="${esc(slugify(s))}" aria-pressed="false" data-cur="filter">${esc(s)}</button>`).join('')}<button type="button" class="extra" data-stack="" hidden data-cur="filter"></button></div>
  </div>
  <section class="grp" id="featured"><ol class="cases">
${feat.map(caseRow).join('\n')}
  </ol></section>
  ${side.length ? `<section class="grp" id="side"><h2 class="gh rv">Side projects</h2><ul class="sides">
${side.map(p => sideCard(p)).join('\n')}
  </ul></section>` : ''}
  <p class="empty" id="empty" hidden>Nothing built with <b id="emptyQ"></b> yet. <button type="button" id="reset" data-cur="reset">Show everything</button></p>
  ${hire}
</div>`
  return layout({ path: '/projects/', title: `Projects · ${AUTHOR}`, description: 'Projects by Shoryavardhaan: Buy4Chai, SarkarSathi, a LiFi street-lamp mesh, AI planning research, and smaller side projects.', active: 'projects', main, bodyAttrs: ' data-page="projects"', image: projects.find(p => p.images[0])?.images[0].src })
}

function relatedProjects(p, all) {
  const st = new Set(p.stack), tp = new Set(p.topics)
  return all.filter(o => o !== p).map((o, i) => ({ o, i, s: o.topics.filter(t => tp.has(t)).length * 3 + o.stack.filter(s => st.has(s)).length * 2 + (o.featured === p.featured ? 1 : 0) }))
    .filter(x => x.s > 2).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map(x => x.o)
}

function fig(im, eager) {
  return `<figure class="fig" data-zoom><img src="${esc(im.src)}" alt="${esc(im.alt)}"${im.width ? ` width="${im.width}" height="${im.height}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ''}</figure>`
}

function projectPage(p, i, projects, postsByProject) {
  const prev = projects[i - 1], next = projects[i + 1], rel = relatedProjects(p, projects)
  const [cover, ...rest] = p.images
  const facts = [
    p.period || p.year ? ['When', p.period || p.year] : null,
    p.role ? ['Role', p.role] : null,
    p.status ? ['Status', STATUS[p.status] || p.status] : null,
    p.license ? ['License', p.license] : null,
  ].filter(Boolean)
  const writing = postsByProject.get(p.slug) || []
  const main = `<article class="post case-study">
  <div class="ahead">
    <div class="crumbs rv"><a class="back" href="/projects/" data-cur="back">${BACK}Projects</a>${p.featured ? '' : '<span>Side project</span>'}</div>
    <h1 class="rv">${esc(p.title)}</h1>
    <p class="sub rv">${esc(p.question || p.tagline)}</p>
    ${p.question ? `<p class="tagline rv">${esc(p.tagline)}</p>` : ''}
    ${Object.keys(p.links).length ? `<div class="ctas rv">${LINKS.filter(([k]) => p.links[k]).map(([k, l], j) => `<a class="btn${j === 0 ? ' solid' : ''}" href="${esc(p.links[k])}" target="_blank" rel="noopener" data-cur="${k}">${k === 'live' ? 'Open live' : k === 'paper' ? 'Read the paper' : 'Source'}${ARW}</a>`).join('')}</div>` : ''}
    <dl class="facts rv">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}<div class="fstack"><dt>Stack</dt><dd><span class="chips">${stackChips(p.stack, false)}</span></dd></div></dl>
  </div>
  ${p.stats.length ? `<div class="stats rv" style="--n:${p.stats.length}">${p.stats.map(s => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : ''}
  ${cover ? `<div class="hero rv cover">${fig(cover, true)}</div>` : ''}
  <div class="body">
    <div class="prose rv">
${p.html}
    </div>
    ${rest.length ? `<section class="shots"><h2>Screenshots</h2><div class="shotgrid${rest.length === 1 ? ' one' : ''}">${rest.map(im => fig(im)).join('')}</div></section>` : ''}
    ${writing.length ? `<div class="writing">${writing.map(w => `<a class="projlink" href="${w.url}" data-cur="read"><span><small>Writing</small><b>${esc(w.title)}</b><span>${esc(w.subtitle)}</span></span>${NEXT}</a>`).join('')}</div>` : ''}
    ${hire}
  </div>
  <section class="more">
    ${rel.length ? `<h2>Related</h2><ul class="sides">${rel.map(r => sideCard(r, false)).join('')}</ul>` : ''}
    <nav class="pn" aria-label="Previous and next projects">
      ${prev ? `<a href="${prev.url}" rel="prev" data-cur="previous"><small>${BACK}Previous</small>${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="r" href="${next.url}" rel="next" data-cur="next"><small>Next${NEXT}</small>${esc(next.title)}</a>` : '<span></span>'}
    </nav>
  </section>
</article>`
  return layout({ path: p.url, title: `${p.title} · Projects · ${AUTHOR}`, description: p.description, image: cover?.src, imageAlt: cover?.alt, active: 'projects', main, bodyAttrs: ' data-page="project" data-crt="soft"' })
}

/* ================================================================ run */
const t0 = performance.now()
const sources = ['posts', 'projects'].flatMap(d => readdirSync(join(CONTENT, d)).filter(f => f.endsWith('.md')).map(f => readFileSync(join(CONTENT, d, f), 'utf8')))
await prepareHighlighter(sources)

const projects = loadProjects()
const posts = loadPosts()
const projectsBySlug = new Map(projects.map(p => [p.slug, p]))
const postsByProject = new Map()
posts.forEach(p => { if (p.project) postsByProject.set(p.project, [...(postsByProject.get(p.project) || []), p]) })
for (const p of posts) if (p.project && !projectsBySlug.has(p.project)) console.warn(`  ! ${p.slug}: unknown project "${p.project}"`)

// blog
out('blog/index.html', blogIndex(posts))
posts.forEach((p, i) => out(`blog/${p.slug}/index.html`, postPage(p, i, posts, projectsBySlug)))
const tags = tagCounts(posts).map(([t]) => t)
out('blog/tags/index.html', tagsIndex(posts))
tags.forEach(t => out(`blog/tags/${slugify(t)}/index.html`, tagPage(t, posts.filter(p => p.tags.includes(t)))))
out('blog/feed.xml', feed(posts.filter(p => !p.draft)))
out('blog/search.json', JSON.stringify(posts.map(p => ({ slug: p.slug, text: p.text }))))
out('data/posts.json', JSON.stringify(posts.filter(p => !p.draft).map(p => ({
  slug: p.slug, title: p.title, subtitle: p.subtitle, date: p.date, dateLabel: p.dateLabel, category: p.category, tags: p.tags,
  url: p.url, readMinutes: p.readMinutes, hero: p.hero, heroAlt: p.heroAlt, external: p.external, platform: p.external ? p.platform : null, featured: p.featured,
})), null, 2) + '\n')

// projects
out('projects/index.html', projectsIndex(projects))
projects.forEach((p, i) => out(`projects/${p.slug}/index.html`, projectPage(p, i, projects, postsByProject)))
out('data/projects.json', JSON.stringify(projects.filter(p => !p.draft).map(p => ({
  slug: p.slug, title: p.title, tagline: p.tagline, question: p.question, year: p.year, period: p.period, role: p.role, status: p.status,
  stack: p.stack, topics: p.topics, links: p.links, stats: p.stats, cover: p.images[0] || null, images: p.images,
  featured: p.featured, order: p.order, url: p.url,
})), null, 2) + '\n')

const removed = cleanStale()
console.log(`content: ${posts.length} posts, ${tags.length} tags, ${projects.length} projects → public/ (${changed} written, ${removed} removed, ${Math.round(performance.now() - t0)} ms)${SHOW_DRAFTS ? ' [drafts on]' : ''}`)
