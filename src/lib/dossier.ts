// Everything about me and this site in one structured object, built at build time from the content
// folders and data files. It feeds every machine-readable surface, so they can never disagree:
// machine mode (home), /agents/ (the page for AI agents), /agents.json, /llms.txt, /llms-full.txt.
import { getAbout, getHighlights, getPosts, getProjects, ageAt, statusLabel, type Post, type Project } from './content'
import { EXPERIENCE } from '../data/experience'
import { TOOLS, CHIPS } from '../data/stack'
import { HIRE_LINE, SERVICES, STEPS, FAQ } from '../data/hire'
import { AUTHOR, SHORT, SITE, EMAIL, CAL, GITHUB_USER, DEFAULT_OG, ROLE, CITY, REGION, COUNTRY, BUILDS, STATUS, STATUS_DETAIL } from '../data/site'
import { FULL_NAME, SAME_AS, PROFILE_NOTE } from './seo'

export const plain = (h: string): string => h.replace(/<[^>]+>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').replace(/\s([.,;:!?)])/g, '$1').trim()
/** Rendered HTML to Markdown-ish paragraphs: code stays fenced and unflattened, table cells and definition
 *  terms stay apart, and headings sit below the ## used for each project or post. */
const paras = (h: string): string[] => {
  const code: string[] = []
  return h
    .replace(/<button[\s\S]*?<\/button>|<a[^>]*class="[^"]*\banc\b[\s\S]*?<\/a>/g, '')
    .replace(/<pre[\s\S]*?<\/pre>/g, m => {
      const t = m.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(?:39|x27);/gi, "'").replace(/&#x3C;/gi, '<').replace(/&#x26;|&amp;/gi, '&')
      return `<p>@@code${code.push('```\n' + t.trim() + '\n```') - 1}@@</p>`
    })
    .replace(/<h[1-6][^>]*>/g, m => m + '### ')
    .replace(/<\/t[dh]>\s*(?=<t[dh])/g, ' | ')
    .replace(/<\/dt>/g, ': ')
    .split(/<\/(?:p|li|tr|dd|h[1-6]|blockquote|figcaption)>/).map(plain).filter(Boolean)
    .map(t => t.replace(/@@code(\d+)@@/, (_, i) => code[+i]!))
}

/** How I write (from my posts and LinkedIn; also in docs/minimal-redesign/ABOUT-COPY.md). */
export const VOICE = [
  'Short declarative sentences, often fragments, stacked for rhythm ("Not with permission. Not with a plan."), then one longer sentence that carries the specifics.',
  'Problem first, thing second: who is stuck and why, then what I built.',
  'Numbers stated plainly and left to stand (29 upvotes, 33 comments; 95 ms to 6.7 ms).',
  'Dry, understated humour from flat lists and deadpan asides, never a joke setup.',
  'Admits failure and small numbers without spin. Ends on a thought, not a call to action.',
  'Reversals: "Not X. Y." / "It wasn\'t the book. It was finishing."',
  'Words I use: ship, real, cope, gap, constraint, figure it out, see what breaks.',
  'Never: "passionate", hype adjectives, exclamation marks, "excited to", emoji in prose, engagement-bait questions, claiming credit for work I directed but did not build.',
]

/** The look of the site, for anyone making something that should match it. */
export const BRAND = {
  accent: '#39d353 (dark theme) / #1a7f37 (light theme): the only accent colour',
  dark: { bg: '#0b0b0c', surface: '#141416', text: '#ededed', text2: '#a0a0a4', text3: '#5d5d62', line: 'rgba(255,255,255,.08)' },
  light: { bg: '#f6f6f4', surface: '#ececea', text: '#111111', text2: '#5d5d5d', text3: '#a0a0a0', line: 'rgba(0,0,0,.08)' },
  commitGreens: ['#0e4429', '#006d32', '#26a641', '#39d353'],
  fonts: 'Geist (text, 400/500/600), Geist Mono (machine mode, code)',
  motion: 'slow spring easing cubic-bezier(.22,1,.36,1); nothing moves under the cursor; respects prefers-reduced-motion',
  rules: [
    'Minimal and content-first, with a few crafted moments. Dark by default, light toggle.',
    'One accent (green). Shadows only on things that float. Buttons and cards are flat.',
    'No small grey uppercase labels, no hint text, no decorative glows, no cream/copper/serif-italic look.',
  ],
  assets: [
    { what: 'Portrait, cut out (640x640 WebP, transparent)', url: '/img/me-cut.webp' },
    { what: 'Portrait, square photo', url: '/img/me.webp' },
    { what: 'Portrait, full photo', url: '/img/me-pagdi.webp' },
    { what: 'Link-preview card (1200x630)', url: DEFAULT_OG },
    { what: 'Logo mark: a green rounded square with a lowercase "s"', url: '/favicon.svg' },
  ],
}

/** Every route on the site and what it is. */
export const STRUCTURE: [path: string, what: string][] = [
  ['/', 'Home: hero, Experience (git-graph of roles), Work (selected pieces from /hire/), Projects (featured projects), About, Writing (newest posts with a reading panel), Highlights, contact. A "machine" toggle (or the m key) shows the same site as text.'],
  ['/hire/', 'Hire me: three services (AI agents and automations, internal tools and web apps, landing pages and UI), selected work with outcomes, how a project runs, questions, and how to start: a call or a brief.'],
  ['/hire/brief/', 'Send a project brief: what is needed, a description, when and an optional budget, name and email. An assistant may fill it in for someone, once per project.'],
  ['/projects/', 'All projects: featured case studies and side projects, filterable by stack.'],
  ['/projects/<slug>/', 'One case study: the question, links, facts, the write-up, screenshots, related writing.'],
  ['/blog/', 'All writing, grouped by year, with search, categories and topics.'],
  ['/blog/<slug>/', 'One post.'],
  ['/blog/tags/', 'Every topic; /blog/tags/<tag>/ lists its posts.'],
  ['/blog/feed.xml', 'RSS feed of every post.'],
  ['/resume.pdf', 'One-page résumé (PDF).'],
  ['/agents/', 'This information as a page, for AI agents and curious humans.'],
  ['/agents.json', 'This information as JSON.'],
  ['/llms.txt', 'Summary for language models, with links.'],
  ['/llms-full.txt', 'Everything, including the full text of every post and case study.'],
  ['/data/posts.json, /data/projects.json', 'Posts and projects as JSON.'],
  ['/sitemap-index.xml', 'Sitemap.'],
]

export interface Dossier {
  person: Record<string, unknown>
  hero: string
  about: string[]
  projects: (Pick<Project, 'slug' | 'title' | 'tagline' | 'question' | 'year' | 'period' | 'role' | 'status' | 'license' | 'stack' | 'topics' | 'links' | 'stats' | 'featured'> & { url: string; statusLabel: string | null; body: string[] })[]
  posts: (Pick<Post, 'slug' | 'title' | 'subtitle' | 'summary' | 'date' | 'dateLabel' | 'category' | 'tags' | 'readMinutes' | 'external' | 'platform'> & { url: string; body: string[] })[]
  experience: { name: string; type: string; ongoing: boolean; roles: { role: string; period: string }[]; desc: string; links: { label: string; url: string }[] }[]
  highlights: { meta: string; title: string; text: string; stat: string | null; url: string | null; sources: { url: string; label: string }[] }[]
  stack: { name: string; line: string; tags: string[] }[]
  tools: string[]
  updated: string
}

/** /hire/ as plain data: absolute URLs, so it reads the same anywhere */
export const HIRE = {
  url: SITE + '/hire/', line: HIRE_LINE,
  services: SERVICES.map(s => ({
    title: s.title, line: s.line, includes: s.gets,
    work: s.cases.map(c => ({ name: c.name, kind: c.kind, ...(c.note ? { note: c.note } : {}), problem: c.problem, built: c.built, outcome: c.outcome, stack: c.stack, ...(c.extras ? { canAdd: c.extras.items } : {}), ...(c.versions ? { versions: c.versions.map(v => ({ name: v.name, edition: v.tag, what: v.what, url: v.link.url })) } : {}), links: c.links.map(l => ({ label: l.label, url: l.url.startsWith('/') ? SITE + l.url : l.url })) })),
  })),
  process: STEPS.map(([step, what]) => ({ step, what })),
  faq: FAQ.map(([q, a]) => ({ q, a })),
}

export async function getDossier(): Promise<Dossier> {
  const [about, posts, projects, highlights] = await Promise.all([getAbout(), getPosts(), getProjects(), getHighlights()])
  const age = ageAt()
  return {
    person: {
      name: FULL_NAME, goesBy: SHORT, alsoWritten: AUTHOR, role: `${ROLE[0]!.toUpperCase() + ROLE.slice(1)}: ${BUILDS}`,
      based: `${CITY}, ${REGION}, ${COUNTRY}`, age, buildingSince: 'age 14', yearsBuilding: Math.max(1, age - 14),
      status: `${STATUS} (${STATUS_DETAIL})`,
      email: EMAIL, bookACall: CAL, site: SITE + '/', github: `https://github.com/${GITHUB_USER}`, profiles: SAME_AS, profileNotes: PROFILE_NOTE,
    },
    hero: plain(about.hero),
    about: paras(about.html),
    projects: projects.map(p => ({
      slug: p.slug, url: SITE + p.url, title: p.title, tagline: p.tagline, question: p.question, year: p.year, period: p.period, role: p.role,
      status: p.status, statusLabel: p.status ? statusLabel(p.status) : null, license: p.license, stack: p.stack, topics: p.topics,
      links: p.links, stats: p.stats, featured: p.featured, body: paras(p.html),
    })),
    posts: posts.map(p => ({
      slug: p.slug, url: SITE + p.url, title: p.title, subtitle: p.subtitle, summary: p.summary, date: p.date, dateLabel: p.dateLabel, category: p.category,
      tags: p.tags, readMinutes: p.readMinutes, external: p.external, platform: p.platform, body: paras(p.html),
    })),
    experience: EXPERIENCE.map(b => ({ name: b.name, type: b.type, ongoing: !b.to, roles: b.roles.map(([role, period]) => ({ role, period: period.replace('→', 'present') })), desc: b.desc, links: (b.links ?? []).map(([label, url]) => ({ label, url })) }))
      .sort((a, b) => Number(b.ongoing) - Number(a.ongoing)),
    highlights: highlights.map(h => ({
      meta: h.meta, title: h.quote ? `Recommendation from ${h.quote.by}, ${h.quote.role}` : h.title,
      text: h.quote ? `"${h.quote.text}"` : plain(h.html), stat: h.stat ?? (h.stats.length ? h.stats.map(s => `${s.value} ${s.label}`).join(', ') : null),
      url: h.href ? (h.href.startsWith('/') ? SITE + h.href : h.href) : null,
      sources: h.sources,
    })),
    stack: Object.values(TOOLS).map(t => ({ name: t.name, line: t.line, tags: t.tags })),
    tools: CHIPS.map(([, l]) => l),
    updated: new Date().toISOString().slice(0, 10),
  }
}
