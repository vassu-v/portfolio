// One rehype pass that reproduces the old markdown-it renderer (scripts/build-content.mjs):
//  - h2/h3 get ids from slugify() (deduped) and a leading `<a class="anc">#</a>`; collected as the toc
//  - an image alone in a paragraph becomes <figure class="fig" data-zoom> with its title as caption
//  - images get width/height, loading=lazy, decoding=async
//  - links: external -> target=_blank rel=noopener data-cur=open; internal -> data-cur read|open
//  - code blocks are wrapped in <div class="code"> with a Copy button; tables in <div class="tbl">
//  - GFM footnotes are rewritten to the markdown-it-footnote markup the CSS expects
//  - dd > p (single) is unwrapped (markdown-it-deflist renders tight lists)
// Results for the page are written to the frontmatter that `render()` returns as
// `remarkPluginFrontmatter.site`: { toc, words, readMinutes, text } (namespaced so it never
// clobbers a real frontmatter field such as a post's own `readMinutes`).
import type { Root, Element, ElementContent, Text, Parent } from 'hast'
import type { Plugin } from 'unified'
import { visit, SKIP } from 'unist-util-visit'
import { h } from 'hastscript'
import { slugify } from '../text'
import { imgSize } from '../img-size'
import { mediaUrl, ownerOf } from '../media'
import { SITE } from '../../data/site'

export interface TocItem { id: string; text: string; level: 2 | 3 }
export interface SiteFrontmatter { toc: TocItem[]; words: number; readMinutes: number; text: string }

const isEl = (n: unknown, tag?: string): n is Element =>
  !!n && (n as Element).type === 'element' && (!tag || (n as Element).tagName === tag)
const isBlank = (n: ElementContent) => n.type === 'text' && !n.value.trim()

/** Text with a space at every element boundary, like the old stripHtml (keeps word counts identical). */
function textOf(node: Root | ElementContent, skip: (e: Element) => boolean): string {
  if (node.type === 'text') return node.value
  if (node.type === 'raw') return node.value.replace(/<[^>]+>/g, ' ')
  if (node.type === 'element' && skip(node)) return ' '
  if ('children' in node) return ' ' + (node.children as ElementContent[]).map(c => textOf(c, skip)).join('') + ' '
  return ''
}
const plain = (node: Element) => textOf(node, () => false).replace(/\s+/g, ' ').trim()
const cls = (e: Element): string[] => {
  // hast uses `className`; Shiki's output carries a raw `class` string
  const c: unknown = e.properties.className ?? e.properties.class
  return Array.isArray(c) ? c.flatMap(x => String(x).split(' ')) : typeof c === 'string' ? c.split(' ') : []
}

export const rehypeSite: Plugin<[], Root> = () => (tree, file) => {
  const toc: TocItem[] = []
  const used = new Set<string>()

  visit(tree, 'element', (node, index, parent) => {
    const p = parent as Parent | undefined

    // headings: ids + anchor
    if (node.tagName === 'h2' || node.tagName === 'h3') {
      const text = plain(node)
      let id = slugify(text) || 'section', n = 2
      while (used.has(id)) id = `${slugify(text)}-${n++}`
      used.add(id)
      node.properties.id = id
      node.children.unshift(h('a', { className: ['anc'], href: `#${id}`, ariaLabel: 'Link to this section', dataCur: 'link' }, '#'))
      toc.push({ id, text, level: node.tagName === 'h2' ? 2 : 3 })
      return SKIP
    }

    // lone image paragraph -> figure
    if (node.tagName === 'p' && p && index != null) {
      const kids = node.children.filter(c => !isBlank(c))
      if (kids.length === 1 && isEl(kids[0], 'img')) {
        const img = kids[0]
        const title = img.properties.title ? String(img.properties.title) : ''
        const fig = h('figure', { className: ['fig'], dataZoom: '' }, [img, ...(title ? [h('figcaption', title)] : [])])
        p.children[index] = fig
      }
      return
    }

    if (node.tagName === 'img') {
      const own = ownerOf(file.path), raw = String(node.properties.src ?? '')
      const src = own ? mediaUrl(own.kind, own.slug, decodeURI(raw))! : raw
      const s = imgSize(src)
      const { alt } = node.properties
      node.properties = { src, alt: alt ?? '', ...(s ? { width: s.w, height: s.h } : {}), loading: 'lazy', decoding: 'async' }
      return
    }

    if (node.tagName === 'a') {
      const href = String(node.properties.href ?? '')
      if (cls(node).includes('anc') || 'dataFootnoteRef' in node.properties || 'dataFootnoteBackref' in node.properties) return
      if (/^https?:/.test(href) && !href.startsWith(SITE)) Object.assign(node.properties, { target: '_blank', rel: 'noopener', dataCur: 'open' })
      else if (!href.startsWith('#')) node.properties.dataCur = href.startsWith('/blog') ? 'read' : 'open'
      return
    }

    // code blocks: <div class="code"><pre class="shiki ...">…</pre><button class="cpy">Copy</button></div>
    if (node.tagName === 'pre' && p && index != null && !(isEl(p) && cls(p).includes('code'))) {
      // Astro's Shiki emits "astro-code astro-code-themes github-light github-dark"; the old build had
      // "shiki shiki-themes github-light github-dark" (pages.css styles .shiki)
      const c = cls(node).filter(x => x !== 'astro-code').map(x => (x === 'astro-code-themes' ? 'shiki-themes' : x))
      delete node.properties.class
      node.properties.className = c.includes('shiki') ? c : ['shiki', ...c]
      p.children[index] = h('div', { className: ['code'] }, [node, h('button', { className: ['cpy'], type: 'button', dataCur: 'copy' }, 'Copy')])
      return SKIP
    }

    if (node.tagName === 'table' && p && index != null && !(isEl(p) && cls(p).includes('tbl'))) {
      p.children[index] = h('div', { className: ['tbl'] }, [node])
      return SKIP
    }

    if (node.tagName === 'dd') {
      const kids = node.children.filter(c => !isBlank(c))
      if (kids.length === 1 && isEl(kids[0], 'p')) node.children = kids[0].children
      const last = node.children[node.children.length - 1]
      if (last?.type === 'text') last.value = last.value.replace(/\s+$/, '')
      return
    }

    // GFM footnotes -> markdown-it-footnote markup
    if (node.tagName === 'sup' && node.children.some(c => isEl(c, 'a') && 'dataFootnoteRef' in c.properties)) {
      const a = node.children.find((c): c is Element => isEl(c, 'a'))!
      const n = String(a.properties.href ?? '').replace(/^#user-content-fn-/, '')
      node.properties = { className: ['footnote-ref'] }
      a.properties = { href: `#fn${n}`, id: `fnref${n}` }
      a.children = [{ type: 'text', value: n } as Text]
      return SKIP
    }
    if (node.tagName === 'section' && 'dataFootnotes' in node.properties) {
      node.properties = { className: ['footnotes'], ariaLabel: 'Footnotes' }
      node.children = node.children.filter(c => !isEl(c, 'h2'))
      visit(node, 'element', li => {
        if (li.tagName === 'li' && String(li.properties.id ?? '').startsWith('user-content-fn-')) li.properties = { id: 'fn' + String(li.properties.id).replace('user-content-fn-', ''), className: ['footnote-item'] }
        if (li.tagName === 'a' && 'dataFootnoteBackref' in li.properties) {
          const n = String(li.properties.href ?? '').replace(/^#user-content-fnref-/, '')
          li.properties = { href: `#fnref${n}`, className: ['fn-back'], ariaLabel: 'Back to the text' }
          li.children = [{ type: 'text', value: '↩' }]
        }
      })
      return SKIP
    }
    return
  })

  const text = textOf(tree, e => cls(e).includes('anc')).replace(/\s+/g, ' ').trim()
  const words = text.split(/\s+/).filter(Boolean).length
  const astro = ((file.data as { astro?: { frontmatter?: Record<string, unknown> } }).astro ??= {})
  const fm = (astro.frontmatter ??= {})
  fm.site = { toc, words, readMinutes: Math.max(1, Math.ceil(words / 220)), text } satisfies SiteFrontmatter
}
