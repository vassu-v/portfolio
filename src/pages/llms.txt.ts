// llms.txt (the plain-text summary AI assistants read), generated at build from the same content as
// the pages, so it can never go stale: about, projects, writing, experience, links.
import type { APIRoute } from 'astro'
import { getAbout, getPosts, getProjects } from '../lib/content'
import { EXPERIENCE } from '../data/experience'
import { SITE, EMAIL, CAL } from '../data/site'
import { FULL_NAME, SAME_AS } from '../lib/seo'

const plain = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()

export const GET: APIRoute = async () => {
  const [about, posts, projects] = await Promise.all([getAbout(), getPosts(), getProjects()])
  const proj = (p: (typeof projects)[number]) => `- [${p.title}](${SITE}${p.url}): ${p.description}${p.links.source ? ` Source: ${p.links.source}` : ''}${p.links.live ? ` · Live: ${p.links.live}` : ''}${p.links.paper ? ` · Paper: ${p.links.paper}` : ''}`
  const lines = [
    `# ${FULL_NAME}`, '',
    `> ${plain(about.hero).replace(/I'm \d+, /, '')}`, '',
    about.html.split('</p>').map(plain).filter(Boolean).join('\n\n'), '',
    '## Projects', '', ...projects.filter(p => p.featured).map(proj), '',
    '## Side projects', '', ...projects.filter(p => !p.featured).map(proj), '',
    '## Writing', '', ...posts.map(p => `- [${p.title}](${SITE}${p.url}) (${p.dateLabel}): ${p.description}`), '',
    '## Experience', '', ...EXPERIENCE.map(b => `- ${b.name}: ${b.roles.map(r => `${r[0]} (${r[1].replace('→', 'present')})`).join(', ')}`), '',
    '## Contact', '', `- Email: ${EMAIL}`, `- Book a call: ${CAL}`, ...SAME_AS.map(u => `- ${u}`), '',
  ]
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
