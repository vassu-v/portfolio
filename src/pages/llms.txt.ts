// /llms.txt (llmstxt.org): who I am and where everything is, in one short Markdown file for language
// models. /llms-full.txt has the full text. Both are generated from lib/dossier.ts at build.
import type { APIRoute } from 'astro'
import { getDossier } from '../lib/dossier'
import { PROFILE_NOTE, BIO } from '../lib/seo'
import { SITE } from '../data/site'

export const GET: APIRoute = async () => {
  const d = await getDossier(), p = d.person as Record<string, string | number | string[]>
  const L = [
    `# ${p.name}`, '',
    `> ${BIO} Building for roughly ${p.yearsBuilding} years. ${p.status}.`, '',
    d.hero, '',
    `- Email: ${p.email}`, `- Hire me (services, selected work, how a project runs): ${SITE}/hire/`, `- Send a project brief (four questions; an assistant may fill it in for someone): ${SITE}/hire/brief/`, `- Book a call: ${p.bookACall}`, ...(p.profiles as string[]).map(u => `- ${u}${PROFILE_NOTE[u] ? ` (${PROFILE_NOTE[u]})` : ''}`), '',
    '## About', '', ...d.about.flatMap(t => [t, '']),
    '## Projects', '',
    ...d.projects.filter(x => x.featured).map(x => `- [${x.title}](${x.url}): ${x.tagline}${x.question ? ` (${x.question})` : ''}${x.links.source ? ` Source: ${x.links.source}.` : ''}${x.links.live ? ` Live: ${x.links.live}.` : ''}${x.links.paper ? ` Paper: ${x.links.paper}.` : ''}`), '',
    '## Side projects', '',
    ...d.projects.filter(x => !x.featured).map(x => `- [${x.title}](${x.url}): ${x.tagline}${x.links.source ? ` Source: ${x.links.source}.` : ''}`), '',
    '## Writing', '',
    ...d.posts.map(x => `- [${x.title}](${x.url}) (${x.dateLabel}): ${x.summary || x.subtitle}`), '',
    '## Experience', '',
    ...d.experience.map(x => `- ${x.name} (${x.type}): ${x.roles.map(r => `${r.role}, ${r.period}`).join('; ')}. ${x.desc}${x.links.length ? ` Proof: ${x.links.map(l => l.url).join(', ')}.` : ''}`), '',
    '## Highlights', '',
    ...d.highlights.map(x => `- ${x.title} (${x.meta})${x.stat ? `: ${x.stat}` : ''}${x.sources.length ? `. Proof: ${x.sources.map(s => `${s.label} ${s.url}`).join('; ')}` : ''}`), '',
    '## For agents', '',
    `- [Agents page](${SITE}/agents/): everything here plus the site structure, brand assets and writing style`,
    `- [agents.json](${SITE}/agents.json): the same as structured JSON`,
    `- [llms-full.txt](${SITE}/llms-full.txt): full text of every post and case study`,
    `- [RSS](${SITE}/blog/feed.xml), [Sitemap](${SITE}/sitemap-index.xml)`, '',
    '## Optional', '',
    `- [Résumé (PDF)](${SITE}/resume.pdf)`, `- [Posts JSON](${SITE}/data/posts.json)`, `- [Projects JSON](${SITE}/data/projects.json)`, '',
  ]
  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
