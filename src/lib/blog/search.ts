// Full-text search over /blog/search.json, loaded once on first need. Pure helpers + a lazy loader.

export interface SearchIndex { low: Map<string, string>; raw: Map<string, string> }

const escHtml = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export { escHtml }

let loading: Promise<SearchIndex | null> | null = null
/** Fetches the index once; resolves null if it cannot be loaded. */
export function loadIndex(): Promise<SearchIndex | null> {
  return loading ||= fetch('/blog/search.json').then(r => r.json() as Promise<{ slug: string; text: string }[]>)
    .then(a => ({ low: new Map(a.map(x => [x.slug, x.text.toLowerCase()])), raw: new Map(a.map(x => [x.slug, x.text])) }))
    .catch(() => null)
}

/** An escaped ~170-char excerpt around the first matching term, with the terms in <mark>. */
export function snippet(index: SearchIndex | null, slug: string, terms: string[]): string {
  const raw = index?.raw.get(slug); if (!raw) return ''
  const low = raw.toLowerCase(), i = Math.min(...terms.map(t => low.indexOf(t)).filter(i => i >= 0)); if (!isFinite(i)) return ''
  const a = Math.max(0, raw.lastIndexOf(' ', Math.max(0, i - 60)) + 1), b = raw.indexOf(' ', Math.min(raw.length, i + 110))
  const s = escHtml((a > 0 ? '…' : '') + raw.slice(a, b < 0 ? raw.length : b) + (b > 0 ? '…' : ''))
  return s.replace(new RegExp(`(${terms.map(t => reEsc(escHtml(t))).join('|')})`, 'gi'), '<mark>$1</mark>')
}
