// The content layer the pages use: posts and projects with every derived field the old
// scripts/build-content.mjs computed (urls, date labels, reading time, toc, excerpts, sorting,
// related items). Pure data, no markup. Shared by blog, projects and the home page.
import { getCollection, type CollectionEntry } from 'astro:content'
import { slugify, fmtDate, clip } from './text'
import { imgSize, type Size } from './img-size'
import { mediaUrl } from './media'
import type { WorkItem, WorkLinkKind } from './home/work-item'
import { BIRTH } from '../data/site'
import type { SiteFrontmatter, TocItem } from './markdown/rehype-site'

// drafts show in `npm run dev` (and with SHOW_DRAFTS=1), never in a production build
const SHOW_DRAFTS = !!(import.meta.env.DEV || import.meta.env.SHOW_DRAFTS || process.env.SHOW_DRAFTS)

export type PostEntry = CollectionEntry<'posts'>
export type ProjectEntry = CollectionEntry<'projects'>
export type { TocItem }

const siteMeta = (e: PostEntry | ProjectEntry): SiteFrontmatter =>
  ((e.rendered?.metadata?.frontmatter as { site?: SiteFrontmatter } | undefined)?.site) ?? { toc: [], words: 0, readMinutes: 1, text: '' }

export interface Post {
  entry: PostEntry
  slug: string
  url: string
  title: string
  /** for search results and the tab, when the title itself only teases */
  seoTitle: string
  subtitle: string
  /** plain one or two line summary ('' when not set) */
  summary: string
  description: string
  date: string
  precision: 'day' | 'month'
  dateLabel: string
  updated: string | null
  /** "Updated 3 Dec 2026" on the byline, when `updated` is set */
  updatedLabel: string | null
  category: string
  tags: string[]
  hero: string | null
  heroAlt: string
  heroCaption: string
  /** intrinsic size of the hero image, if local */
  heroSize: Size | null
  draft: boolean
  featured: boolean
  external: string | null
  platform: string | null
  project: string | null
  keywords: string[]
  readMinutes: number
  words: number
  /** rendered body HTML (same markup the old build produced) */
  html: string
  toc: TocItem[]
  /** body as plain text (search index, excerpts) */
  text: string
  showToc: boolean
}

export interface ProjectImage { src: string; alt: string; caption: string; width: number | null; height: number | null }
export type ProjectStatus = 'shipped' | 'wip' | 'parked' | 'paused' | 'validating' | 'personal'
export const STATUS: Record<ProjectStatus, string> = { shipped: 'Shipped', wip: 'In progress', parked: 'Parked', paused: 'Paused', validating: 'Validating', personal: 'Personal use' }
export const statusLabel = (s: string) => STATUS[s as ProjectStatus] ?? s
export const LINKS = [['live', 'Live'], ['source', 'Source'], ['paper', 'Paper']] as const
export type LinkKind = (typeof LINKS)[number][0]

/** A figure; `source` is a public page that proves it. */
export interface Stat { value: string; label: string; source?: string }
/** GitHub star/fork counts are proven by the repo itself. */
const GH_STAT = /github stars?|forks?$/i

export interface Project {
  entry: ProjectEntry
  slug: string
  url: string
  title: string
  /** search-result title ('' = "<title> · <author>") */
  seoTitle: string
  keywords: string[]
  /** "YYYY-MM-DD" of the last rewrite, or null */
  updated: string | null
  tagline: string
  question: string
  year: string | null
  period: string | null
  role: string | null
  status: string | null
  license: string | null
  stack: string[]
  topics: string[]
  links: Partial<Record<LinkKind, string>>
  stats: Stat[]
  images: ProjectImage[]
  featured: boolean
  order: number
  /** shown on the home Work list (see content.config.ts) */
  home: { order: number; side: string; links?: LinkKind[] } | null
  draft: boolean
  /** plain one-sentence summary ('' when not set) */
  summary: string
  description: string
  html: string
  toc: TocItem[]
  /** long case studies get the same contents list as posts */
  showToc: boolean
  text: string
}

/** {age} / {years} written in content: the build-time number, wrapped so the page keeps it current. */
export function liveTokens(html: string): string {
  const a = ageAt()
  return html.replace(/\{age\}/g, `<span data-age>${a}</span>`).replace(/\{years\}/g, `<span data-years>${Math.max(1, a - 14)}</span>`)
}
/** The same tokens as plain numbers (descriptions, search text, feeds). */
export const plainTokens = (s: string): string => s.replace(/\{age\}/g, String(ageAt())).replace(/\{years\}/g, String(Math.max(1, ageAt() - 14)))

function toPost(e: PostEntry): Post {
  const d = e.data, m = siteMeta(e)
  const external = d.external, hero = mediaUrl('posts', e.id, d.hero)
  return {
    entry: e, slug: e.id, url: `/blog/${e.id}/`,
    title: d.title, seoTitle: d.seoTitle ?? d.title, subtitle: d.subtitle, summary: d.summary ?? '',
    description: d.description || d.summary || d.subtitle || clip(m.text),
    date: d.date, precision: d.datePrecision, dateLabel: fmtDate(d.date, d.datePrecision),
    updated: d.updated ?? null, updatedLabel: d.updated ? fmtDate(d.updated, 'day') : null,
    category: d.category, tags: d.tags,
    hero, heroAlt: d.heroAlt, heroCaption: d.heroCaption, heroSize: imgSize(hero),
    draft: d.draft, featured: d.featured,
    external, platform: d.platform || (external ? new URL(external).hostname.replace(/^www\./, '') : null),
    project: d.project, keywords: d.keywords,
    readMinutes: d.readMinutes ?? m.readMinutes,
    words: m.words, html: liveTokens(e.rendered?.html ?? ''), toc: m.toc, text: plainTokens(m.text),
    showToc: d.toc != null ? d.toc : m.toc.filter(h => h.level === 2).length >= 3 && m.words > 700,
  }
}

/** Meta description: a short lead (tagline) alone is too thin for search snippets, so it is
 *  followed by the opening of the body, clipped to the ~155 characters search engines show. */
const metaDescription = (lead: string, text: string): string =>
  !lead ? clip(text, 155) : lead.length >= 110 ? lead : clip(`${/[.!?]$/.test(lead) ? lead : lead + '.'} ${text}`, 155)

function toProject(e: ProjectEntry): Project {
  const d = e.data, m = siteMeta(e)
  const links: Project['links'] = {}
  for (const [k] of LINKS) if (d.links[k]) links[k] = d.links[k]
  return {
    entry: e, slug: e.id, url: `/projects/${e.id}/`,
    title: d.title, seoTitle: d.seoTitle ?? '', keywords: d.keywords, updated: d.updated ?? null, tagline: d.tagline, question: d.question,
    year: d.year, period: d.period, role: d.role, status: d.status, license: d.license,
    stack: d.stack, topics: d.topics, links,
    stats: d.stats.map(s => ({ ...s, source: s.source ?? (GH_STAT.test(s.label) && links.source?.includes('github.com') ? links.source : undefined) })),
    images: d.images.map(im => { const src = mediaUrl('projects', e.id, im.src)!, s = imgSize(src); return { ...im, src, width: s?.w ?? null, height: s?.h ?? null } }),
    home: d.home,
    featured: d.featured, order: d.order, draft: d.draft, summary: d.summary ?? '',
    description: d.description || d.summary || metaDescription(d.tagline, plainTokens(m.text)),
    html: liveTokens(e.rendered?.html ?? ''), toc: m.toc, text: plainTokens(m.text),
    showToc: m.toc.filter(h => h.level === 2).length >= 3 && m.words > 700,
  }
}

/** All posts, newest first (drafts only with SHOW_DRAFTS=1). */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('posts')).map(toPost).filter(p => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || b.title.localeCompare(a.title))
}

/** All projects: featured first, then `order`, then title. */
export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects')).map(toProject).filter(p => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order || a.title.localeCompare(b.title))
}

/** Up to 3 posts sharing tags (x3), category (x2) and keywords (x1). */
export function relatedPosts(p: Post, all: Post[]): Post[] {
  const tags = new Set(p.tags), kw = new Set(p.keywords)
  return all.filter(o => o !== p).map((o, i) => ({ o, i, s: o.tags.filter(t => tags.has(t)).length * 3 + (o.category === p.category ? 2 : 0) + o.keywords.filter(k => kw.has(k)).length }))
    .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map(x => x.o)
}

/** Up to 3 projects sharing topics (x3), stack (x2) and featured-ness (x1), score > 2. */
export function relatedProjects(p: Project, all: Project[]): Project[] {
  const st = new Set(p.stack), tp = new Set(p.topics)
  return all.filter(o => o !== p).map((o, i) => ({ o, i, s: o.topics.filter(t => tp.has(t)).length * 3 + o.stack.filter(s => st.has(s)).length * 2 + (o.featured === p.featured ? 1 : 0) }))
    .filter(x => x.s > 2).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map(x => x.o)
}

/** [tag, count] pairs, most used first. */
export function tagCounts(posts: Post[]): [string, number][] {
  const m = new Map<string, number>()
  posts.forEach(p => p.tags.forEach(t => m.set(t, (m.get(t) || 0) + 1)))
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

/** The home Work rows: projects with a `home:` block, by home.order. */
export async function getHomeWork(): Promise<WorkItem[]> {
  return (await getProjects()).filter(p => p.home).sort((a, b) => a.home!.order - b.home!.order).map(p => ({
    name: p.title, slug: p.slug, q: p.question, side: p.home!.side,
    imgs: p.images.slice(0, 3).map(i => i.src),
    links: LINKS.filter(([k]) => p.links[k] && (!p.home!.links || p.home!.links.includes(k))).map(([k]) => [k, p.links[k]!] as [WorkLinkKind, string]),
  }))
}

export interface Highlight {
  slug: string; order: number; meta: string; title: string; wide: boolean; href: string | null
  stat: string | null; stats: Stat[]; sources: { url: string; label: string }[]; quote: { text: string; by: string; role: string } | null
  img: { src: string; alt: string } | null
  /** the card text, rendered from the Markdown body */
  html: string
}

/** Home Highlights, by `order` (drafts only in dev). */
export async function getHighlights(): Promise<Highlight[]> {
  return (await getCollection('highlights')).filter(e => SHOW_DRAFTS || !e.data.draft).map(e => {
    const d = e.data
    return {
      slug: e.id, order: d.order, meta: d.meta, title: d.title, wide: d.wide, href: d.href ?? null,
      stat: d.stat ?? null, stats: d.stats, quote: d.quote ?? null,
      sources: [...(d.source ? [{ url: d.source, label: d.sourceLabel || new URL(d.source).hostname.replace(/^www\./, '') }] : []), ...d.sources],
      img: d.image ? { src: mediaUrl('highlights', e.id, d.image)!, alt: d.imageAlt } : null,
      html: liveTokens(e.rendered?.html ?? ''),
    }
  }).sort((a, b) => a.order - b.order)
}

/** Whole years since BIRTH on `at` (build time; the page updates it on the client too). */
export function ageAt(at = new Date()): number {
  let a = at.getFullYear() - BIRTH.getFullYear()
  if (at < new Date(at.getFullYear(), BIRTH.getMonth(), BIRTH.getDate())) a--
  return a
}

/** content/about/about.md: the hero paragraph as HTML ({age}/{years} become live spans, **x** bold)
 *  and the About section body. */
export async function getAbout(): Promise<{ hero: string; html: string }> {
  const e = (await getCollection('about'))[0]
  if (!e) throw new Error('content/about/about.md is missing')
  const age = ageAt()
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const hero = esc(e.data.hero)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\{age\}/g, `<span id="age">${age}</span>`)
    .replace(/\{years\}/g, `<span data-years>${Math.max(1, age - 14)}</span>`)
  return { hero, html: liveTokens(e.rendered?.html ?? '') }
}

export const tagUrl = (t: string) => `/blog/tags/${slugify(t)}/`
export { slugify }
