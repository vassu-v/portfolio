// SEO, kept apart from the page code. Pages only hand over facts (title, path, the post or project);
// everything search engines read is built here at build time and injected by Base.astro:
// structured data (JSON-LD: who I am, the site, each post/project, breadcrumbs), the robots rule,
// identity links. robots.txt, llms.txt, sitemap and RSS are generated from the same content.
//
// One person node (#person) is referenced by every page, so Google ties the site, the posts and the
// projects to one identity, and to the same profiles elsewhere (sameAs).
import { AUTHOR, SITE, DEFAULT_OG, ROLE, CITY, REGION, COUNTRY, BUILDS } from '../data/site'
import type { Post, Project } from './content'

export const FULL_NAME = 'Shoryavardhaan Gupta'
/** The one bio line, word for word wherever a machine reads who I am (home meta, Person, llms.txt, OG alt). */
export const BIO = `${'Shoryavardhaan Gupta'} (Shorya) is a ${ROLE} in ${CITY}, ${COUNTRY}, who builds ${BUILDS}.`
/** Profiles that are me (Google uses them to confirm the identity; also <link rel="me">). */
export const SAME_AS = [
  'https://github.com/vassu-v',
  'https://www.linkedin.com/in/shoryavardhaan',
  'https://x.com/shoryavardhaan',
  'https://www.instagram.com/let_shorya.be/',
  'https://www.instagram.com/sooraj.ka.dhan/',
  'https://medium.com/@shoryavardhaans2',
  'https://orcid.org/0009-0009-1370-5230',
]
/** One-line notes for profiles that need one (llms.txt, agents page). */
export const PROFILE_NOTE: Record<string, string> = {
  'https://www.instagram.com/sooraj.ka.dhan/': 'the rough side: behind-the-scenes and unfiltered',
}
/** Build with NOINDEX=1 for preview deploys (workers.dev), so they never compete with the real site. */
export const NOINDEX = !!(process.env.NOINDEX && process.env.NOINDEX !== '0')

/** Google wants a time and zone on dates; posts carry a day, so pin it to midnight in Kolkata. */
const isoTime = (d: string) => (d.includes('T') ? d : `${d}T00:00:00+05:30`)
const abs = (p: string) => (/^https?:/.test(p) ? p : SITE + p)
const PERSON_ID = SITE + '/#person', SITE_ID = SITE + '/#website'
type Node = Record<string, unknown>

export function personNode(): Node {
  return {
    '@type': 'Person', '@id': PERSON_ID,
    name: FULL_NAME, alternateName: [AUTHOR, 'Shorya'], givenName: AUTHOR, familyName: 'Gupta',
    url: SITE + '/', image: abs('/img/me.webp'),
    jobTitle: `${ROLE[0]!.toUpperCase() + ROLE.slice(1)}: ${BUILDS}`,
    description: BIO,
    address: { '@type': 'PostalAddress', addressLocality: CITY, addressRegion: REGION, addressCountry: 'IN' },
    knowsAbout: ['AI agents', 'Web development', 'Embedded hardware', 'TypeScript', 'Python', 'Civic tech'],
    memberOf: [{ '@type': 'Organization', name: '4MQ.org', url: 'https://4mq.org' }, { '@type': 'Organization', name: 'Bits&Bytes', url: 'https://gobitsnbytes.org/fork' }],
    sameAs: SAME_AS,
  }
}

export function websiteNode(): Node {
  return { '@type': 'WebSite', '@id': SITE_ID, url: SITE + '/', name: AUTHOR, alternateName: [FULL_NAME, 'Shorya'], publisher: { '@id': PERSON_ID }, inLanguage: 'en' }
}

/** [name, path] pairs, home first. */
export function breadcrumbNode(items: [string, string][]): Node {
  return { '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })) }
}

export function homeNode(description: string): Node {
  return { '@type': 'ProfilePage', '@id': SITE + '/#page', url: SITE + '/', name: FULL_NAME, description, mainEntity: { '@id': PERSON_ID }, isPartOf: { '@id': SITE_ID } }
}

export function postNode(p: Post): Node {
  return {
    '@type': 'BlogPosting', '@id': abs(p.url) + '#post', headline: p.title, description: p.description,
    url: abs(p.url), mainEntityOfPage: abs(p.url), datePublished: isoTime(p.date), dateModified: isoTime(p.updated ?? p.date),
    author: { '@id': PERSON_ID }, publisher: { '@id': PERSON_ID }, image: abs(p.hero ?? DEFAULT_OG),
    keywords: [...p.tags, ...p.keywords].join(', '), articleSection: p.category, wordCount: p.words, inLanguage: 'en',
    isPartOf: { '@type': 'Blog', '@id': SITE + '/blog/#blog', name: `${AUTHOR} · Writing`, url: SITE + '/blog/' },
    ...(p.external ? { sameAs: p.external } : {}),
  }
}

export function projectNode(p: Project): Node {
  const code = p.links.source
  return {
    '@type': code ? 'SoftwareSourceCode' : 'CreativeWork', '@id': abs(p.url) + '#project',
    name: p.title, headline: p.title, description: p.description, url: abs(p.url),
    author: { '@id': PERSON_ID }, creator: { '@id': PERSON_ID },
    ...(p.year ? { dateCreated: p.year } : {}),
    ...(p.images[0] ? { image: abs(p.images[0].src) } : {}),
    keywords: [...p.topics, ...p.stack].join(', '),
    ...(code ? { codeRepository: code, programmingLanguage: p.stack } : {}),
    ...(p.license ? { license: p.license } : {}),
    sameAs: [p.links.live, p.links.paper, code].filter(Boolean),
  }
}

export function listNode(name: string, path: string, items: { name: string; url: string }[]): Node {
  return {
    '@type': 'CollectionPage', '@id': abs(path) + '#page', url: abs(path), name, isPartOf: { '@id': SITE_ID },
    mainEntity: { '@type': 'ItemList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(x.url), name: x.name })) },
  }
}

/** The whole JSON-LD block for a page: site + person on every page, plus the page's own nodes. */
export function jsonLd(nodes: Node[] = []): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [websiteNode(), personNode(), ...nodes] }).replace(/</g, '\\u003c')
}
