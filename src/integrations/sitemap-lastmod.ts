// <lastmod> for every sitemap URL, from real dates, never the build time:
//   a post          its `updated` date, else its publish date
//   a tag page      the newest post carrying that tag; /blog/ and /blog/tags/ the newest post
//   everything else the last git commit that touched the files the page is built from
// A shallow checkout (Cloudflare's builder clones only the tip) tries to fetch its history, then asks
// GitHub's public API for each path's last commit; if both fail, those pages get no lastmod rather
// than a wrong one.
import { execSync } from 'node:child_process'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { slugify } from '../lib/text'

const sh = (cmd: string, timeout = 30_000) => { try { return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'], timeout }).toString().trim() } catch { return '' } }
const day = (iso: string) => iso.slice(0, 10)

function gitDate(paths: string[]): string | null {
  const have = paths.filter(p => existsSync(p))
  if (!have.length) return null
  const d = sh(`git log -1 --format=%cI -- ${have.map(p => `"${p}"`).join(' ')}`)
  return d ? day(d) : null
}

const REPO = 'vassu-v/portfolio'
/** last commit date touching a path, from the GitHub API (public repo, so no token needed) */
async function apiDate(path: string): Promise<string | null> {
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'site-build' }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    const r = await fetch(`https://api.github.com/repos/${REPO}/commits?sha=main&per_page=1&path=${encodeURIComponent(path)}`, { headers, signal: AbortSignal.timeout(8000) })
    if (!r.ok) return null
    const j = (await r.json()) as { commit: { committer: { date: string } } }[]
    return j[0] ? day(j[0].commit.committer.date) : null
  } catch { return null }
}

interface PostDate { slug: string; date: string; tags: string[] }
function postDates(): PostDate[] {
  const out: PostDate[] = []
  for (const slug of readdirSync('content/posts')) {
    if (slug.startsWith('_') || !existsSync(`content/posts/${slug}/post.md`)) continue
    const fm = readFileSync(`content/posts/${slug}/post.md`, 'utf8').split(/^---$/m)[1] ?? ''
    if (/^draft:\s*true/m.test(fm)) continue
    const get = (k: string) => fm.match(new RegExp(`^${k}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1]
    const date = get('updated') ?? get('date')
    const tagLine = fm.match(/^tags:\s*\[(.*)\]/m)?.[1] ?? ''
    if (date) out.push({ slug, date, tags: tagLine.split(',').map(t => t.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean) })
  }
  return out
}

/** Tag pages holding a single post: noindexed on the page, and left out of the sitemap. */
export function thinTagPaths(): Set<string> {
  const posts = postDates()
  return new Set([...new Set(posts.flatMap(p => p.tags))].filter(t => posts.filter(p => p.tags.includes(t)).length < 2).map(t => `/blog/tags/${slugify(t)}/`))
}

/** path ("/blog/x/") -> "YYYY-MM-DD" */
export async function lastmodMap(): Promise<Map<string, string>> {
  const m = new Map<string, string>()
  const posts = postDates()
  const newest = (ps: PostDate[]) => ps.map(p => p.date).sort().at(-1)
  for (const p of posts) m.set(`/blog/${p.slug}/`, p.date)
  const all = newest(posts)
  if (all) { m.set('/blog/', all); m.set('/blog/tags/', all) }
  for (const t of new Set(posts.flatMap(p => p.tags))) {
    const d = newest(posts.filter(p => p.tags.includes(t)))
    if (d) m.set(`/blog/tags/${slugify(t)}/`, d)
  }
  // CI (Cloudflare Workers Builds) clones only the tip: fetch the history once, and give up quietly if that fails
  if (sh('git rev-parse --is-shallow-repository') === 'true') sh('git fetch --unshallow --quiet', 90_000)
  const local = sh('git rev-parse --is-shallow-repository') === 'false'

  // content and the page's own template only; site-wide layout tweaks would mark every page as new.
  // Pages that list others (home, /projects/, /agents/) also take the newest date of what they list,
  // which keeps GitHub API calls to about 20 per build (60 an hour are allowed without a token).
  const max = (ds: (string | null | undefined)[]) => ds.filter((x): x is string => !!x).sort().at(-1) ?? null
  const when = async (files: string[]): Promise<string | null> => {
    const have = files.filter(f => existsSync(f))
    return local ? gitDate(have) : max(await Promise.all(have.map(apiDate)))
  }
  const put = (path: string, d: string | null) => { if (d) m.set(path, d) }

  const slugs = readdirSync('content/projects').filter(x => !x.startsWith('_'))
  const projects = await Promise.all(slugs.map(slug => when([`content/projects/${slug}`])))
  slugs.forEach((slug, i) => put(`/projects/${slug}/`, projects[i]))
  const [list, home, agents, privacy, hire, resume] = await Promise.all([
    when(['src/pages/projects/index.astro', 'src/components/projects']),
    when(['src/pages/index.astro', 'src/components/home', 'src/data', 'content/about', 'content/highlights']),
    when(['src/pages/agents.astro', 'src/lib/dossier.ts']),
    when(['src/pages/privacy.astro']),
    when(['src/pages/hire.astro', 'src/data/hire.ts']),
    when(['src/pages/resume.astro']),
  ])
  put('/projects/', max([list, ...projects]))
  put('/', max([home, all, ...projects]))
  put('/agents/', max([agents, home, all, ...projects]))
  put('/privacy/', privacy)
  put('/hire/', hire)
  put('/resume/', resume)
  return m
}
