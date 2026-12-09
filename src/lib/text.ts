// Small text helpers shared by the content layer, pages and markdown plugins.
// Ported 1:1 from the old scripts/build-content.mjs so slugs, dates and excerpts stay identical.

/** URL-safe slug. "Bits & Bytes" -> "bits-and-bytes", diacritics dropped. Used for tags, categories, stacks, heading ids. */
export const slugify = (s: string): string =>
  String(s).toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/** "2026-10-17" -> "17 Oct 2026" (or "Oct 2026" with precision 'month'). */
export const fmtDate = (iso: string, precision: 'day' | 'month' = 'day'): string => {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  return precision === 'month' ? `${MON[m - 1]} ${y}` : `${d} ${MON[m - 1]} ${y}`
}

/** Trim to about n characters at a word boundary, with an ellipsis. */
export const clip = (s: string, n = 160): string =>
  s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,.;:]$/, '') + '…'

/** Crude HTML to text (same as the old build): drops tags, decodes the basic entities, collapses space. */
export const stripHtml = (h: string): string =>
  h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim()

/** Absolute URL on the production site for a root-relative path. */
export const absUrl = (u: string | null | undefined, site: string): string | null | undefined =>
  !u ? u : /^https?:/.test(u) ? u : site + u
