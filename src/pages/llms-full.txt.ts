// /llms-full.txt: everything on the site as one Markdown file: about, every case study and every post
// in full, experience, highlights, stack, structure. Generated from lib/dossier.ts at build.
import type { APIRoute } from 'astro'
import { getDossier, STRUCTURE, VOICE, HIRE } from '../lib/dossier'
import { PROFILE_NOTE } from '../lib/seo'
import { SITE } from '../data/site'

export const GET: APIRoute = async () => {
  const d = await getDossier(), p = d.person as Record<string, string | number | string[]>
  const L = [
    `# ${p.name}`, '',
    `> ${p.role}. ${p.based}. Building for roughly ${p.yearsBuilding} years. ${p.status}. Email ${p.email}. Updated ${d.updated}.`, '',
    d.hero, '', ...d.about.flatMap(t => [t, '']),
    `Profiles: ${(p.profiles as string[]).map(u => PROFILE_NOTE[u] ? `${u} (${PROFILE_NOTE[u]})` : u).join(', ')}`, '',
    '# Projects', '',
    ...d.projects.flatMap(x => [
      `## ${x.title}`, '', `URL: ${x.url}`, x.tagline && `Tagline: ${x.tagline}`, x.question && `Question: ${x.question}`,
      [x.period || x.year, x.statusLabel, x.role, x.license].filter(Boolean).join(' · '),
      x.stack.length ? `Stack: ${x.stack.join(', ')}` : '', x.topics.length ? `Topics: ${x.topics.join(', ')}` : '',
      ...Object.entries(x.links).map(([k, u]) => `${k[0]!.toUpperCase() + k.slice(1)}: ${u}`),
      ...x.stats.map(s => `- ${s.value}: ${s.label}${s.source ? ` (source: ${s.source})` : ''}`), '', ...x.body.flatMap(t => [t, '']),
    ]),
    '# Writing', '',
    ...d.posts.flatMap(x => [
      `## ${x.title}`, '', `URL: ${x.url}`, `Published: ${x.date} · ${x.category} · ${x.tags.join(', ')}${x.external ? ` · original on ${x.platform}: ${x.external}` : ''}`,
      x.subtitle, ...(x.summary ? ['', `Summary: ${x.summary}`] : []), '', ...x.body.flatMap(t => [t, '']),
    ]),
    '# Experience', '',
    ...d.experience.flatMap(x => [`## ${x.name} (${x.type}${x.ongoing ? ', ongoing' : ''})`, '', ...x.roles.map(r => `- ${r.role}, ${r.period}`), '', x.desc, ...(x.links.length ? ['', ...x.links.map(l => `- Proof: ${l.label} ${l.url}`)] : []), '']),
    '# Hire me', '', `${HIRE.line} Page: ${HIRE.url}`, '',
    ...HIRE.services.flatMap(s => [`## ${s.title}`, '', s.line, '', ...s.includes.map(g => `- Includes: ${g}`), '',
      ...s.work.flatMap(w => [`### ${w.name} (${w.kind})${'note' in w && w.note ? ` · ${w.note}` : ''}`, '', `Problem: ${w.problem}`, '', 'Built:', ...w.built.map(pt => `- ${pt}`), '', `Outcome: ${w.outcome}`, `Stack: ${w.stack.join(', ')}`, ...(w.canAdd ? [`Can be added: ${w.canAdd.join('; ')}`] : []), ...(w.versions ?? []).map(v => `- ${v.name} (${v.edition}): ${v.what} ${v.url}`), ...w.links.map(l => `- ${l.label}: ${l.url}`), ''])]),
    '## How a project runs', '', ...HIRE.process.map((x, i) => `${i + 1}. ${x.step}: ${x.what}`), '',
    '## Questions', '', ...HIRE.faq.flatMap(x => [`- ${x.q} ${x.a}`]), '',
    '# Highlights', '', ...d.highlights.map(x => `- ${x.title} (${x.meta}): ${x.text}${x.stat ? ` ${x.stat}.` : ''}${x.url ? ` ${x.url}` : ''}${x.sources.length ? ` Sources: ${x.sources.map(s => `${s.label} ${s.url}`).join('; ')}.` : ''}`), '',
    '# Stack', '', ...d.stack.map(x => `- ${x.name}: ${x.line}`), `- Tools: ${d.tools.join(', ')}`, '',
    '# How I write', '', ...VOICE.map(v => `- ${v}`), '',
    '# Site structure', '', ...STRUCTURE.map(([path, what]) => `- ${SITE}${path.startsWith('/') ? path : '/' + path}: ${what}`), '',
  ]
  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
