// /blog/feed.xml: the newest 30 posts with full content (absolute URLs, heading anchors stripped,
// the hero first, a link to the full piece for external posts). Written by hand instead of with
// @astrojs/rss so the output stays byte-for-byte the same as the old feed (indented, CDATA content,
// &#39; escapes, the same element order).
import type { APIRoute } from 'astro'
import { getPosts, type Post } from '../../lib/content'
import { absUrl } from '../../lib/text'
import { AUTHOR, BLOG_DESCRIPTION, SITE } from '../../data/site'

const esc = (s: string | null | undefined) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const absUrls = (html: string) => html.replace(/(href|src)="\/(?!\/)/g, `$1="${SITE}/`)
const pub = (p: Post) => new Date(p.date + 'T09:00:00+05:30')
// markdown-it escaped " in text as &quot;; the unified pipeline leaves it bare (same DOM, different bytes)
const quoteText = (html: string) => html.split(/(<[^>]*>)/).map((s, i) => i % 2 ? s : s.replace(/"/g, '&quot;')).join('')
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`

function content(p: Post): string {
  const html = p.html.endsWith('\n') ? p.html : p.html + '\n' // the old markdown-it bodies ended with a newline
  const body = absUrls(quoteText(html).replace(/<a class="anc"[^>]*>#<\/a>/g, ''))
    + (p.external ? `<p><a href="${esc(p.external)}">Read the full piece on ${esc(p.platform)}</a></p>` : '')
  return (p.hero ? `<p><img src="${absUrl(p.hero, SITE)}" alt="${esc(p.heroAlt)}"></p>` : '') + body
}

const item = (p: Post) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}${p.url}</link>
    <guid isPermaLink="true">${SITE}${p.url}</guid>
    <pubDate>${pub(p).toUTCString()}</pubDate>
${[p.category, ...p.tags].map(c => `    <category>${esc(c)}</category>`).join('\n')}
    <description>${esc(p.summary || p.subtitle || p.description)}</description>
    <content:encoded>${cdata(content(p))}</content:encoded>
  </item>`

export const GET: APIRoute = async () => {
  const posts = (await getPosts()).filter(p => !p.draft)
  const latest = posts[0] ? pub(posts[0]) : new Date(0)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>${AUTHOR} · Writing</title>
  <link>${SITE}/blog/</link>
  <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>${esc(BLOG_DESCRIPTION)}</description>
  <language>en</language>
  <lastBuildDate>${latest.toUTCString()}</lastBuildDate>
${posts.slice(0, 30).map(item).join('\n')}
</channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
