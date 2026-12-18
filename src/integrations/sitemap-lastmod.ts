// <lastmod> for every sitemap URL, from real dates, never the build time:
//   a post          its `updated` date, else its publish date
//   a tag page      the newest post carrying that tag; /blog/ and /blog/tags/ the newest post
//   everything else the last git commit that touched the files the page is built from
// A shallow checkout (CI clones) first tries to fetch its history; if it can't, those pages get no
// lastmod rather than a wrong one.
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

/** path ("/blog/x/") -> "YYYY-MM-DD" */
export function lastmodMap(): Map<string, string> {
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
  if (sh('git rev-parse --is-shallow-repository') !== 'false') return m

  // content and the page's own template only; site-wide layout tweaks would mark every page as new
  const set = (path: string, files: string[]) => { const d = gitDate(files); if (d) m.set(path, d) }
  set('/', ['src/pages/index.astro', 'src/components/home', 'src/data', 'content/about', 'content/highlights', 'content/posts', 'content/projects', 'src/styles/home.css'])
  set('/projects/', ['src/pages/projects/index.astro', 'content/projects', 'src/components/projects'])
  for (const slug of readdirSync('content/projects')) {
    if (!slug.startsWith('_')) set(`/projects/${slug}/`, [`content/projects/${slug}`])
  }
  set('/agents/', ['src/pages/agents.astro', 'src/lib/dossier.ts', 'content'])
  set('/privacy/', ['src/pages/privacy.astro'])
  return m
}
