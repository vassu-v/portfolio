// /agents.json: everything an agent needs, as JSON (same data as /agents/ and /llms-full.txt).
// Also the "ping": fetch it and `ok` + `updated` say the site is up and when it was last built.
import type { APIRoute } from 'astro'
import { getDossier, STRUCTURE, VOICE, BRAND, HIRE } from '../lib/dossier'
import { SITE } from '../data/site'

export const GET: APIRoute = async () => {
  const d = await getDossier()
  const body = {
    ok: true, updated: d.updated, site: SITE + '/',
    note: 'Public information about Shoryavardhaan Gupta and this site, for AI agents. Cite the page URLs. Brand assets may be used to represent him accurately.',
    endpoints: { page: SITE + '/agents/', llms: SITE + '/llms.txt', llmsFull: SITE + '/llms-full.txt', rss: SITE + '/blog/feed.xml', sitemap: SITE + '/sitemap-index.xml', posts: SITE + '/data/posts.json', projects: SITE + '/data/projects.json' },
    person: d.person, hero: d.hero, about: d.about,
    projects: d.projects, posts: d.posts.map(({ body, ...p }) => ({ ...p, opening: body.slice(0, 2).join(' ') })),
    experience: d.experience, highlights: d.highlights, hire: HIRE, stack: d.stack, tools: d.tools,
    structure: STRUCTURE.map(([path, what]) => ({ path, what })),
    brand: { ...BRAND, assets: BRAND.assets.map(a => ({ ...a, url: SITE + a.url })) }, voice: VOICE,
  }
  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
}
