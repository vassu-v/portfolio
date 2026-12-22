// Machine mode's text, built at build time from the dossier (lib/dossier.ts) and written into the
// page's HTML, so search engines and agents read all of it even before anyone flips the switch.
// Live bits stay live on the client: age ([data-age]), years ([data-years]) and uptime (#uptime).
import { BIRTH } from '../../../data/site'
import type { Dossier } from '../../dossier'

const e = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const a = (href: string, text: string, cur = 'open') => `<a href="${e(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''} data-cur="${cur}">${e(text)}</a>`
const k = (key: string, val: string) => `<span class="k">${e(key.padEnd(10, ' '))}</span>${val}`
const h = (t: string) => `<span class="h">${e(t)}</span>`
const c = (t: string) => `<span class="c">${e(t)}</span>`
const rel = (u: string, site: string) => u.startsWith(site) ? u.slice(site.length) || '/' : u

export function machineLines(d: Dossier, site: string): string[] {
  const p = d.person as Record<string, string | number | string[]>
  return [
    h("# Hi, I'm Shorya."),
    k('name', e(String(p.name))), k('goes by', e(String(p.goesBy))), k('role', e(String(p.role))), k('based', e(String(p.based))),
    k('age', `<span data-age>${p.age}</span>`), k('building', `roughly <span data-years>${p.yearsBuilding}</span> years, since 14`),
    k('uptime', `<span id="uptime">${Math.floor((Date.now() - +BIRTH) / 864e5).toLocaleString('en-IN')}</span> days`),
    k('status', `<span class="g">● ${e(String(p.status))}</span>`),
    k('email', `<a href="#" data-copy data-cur="click to copy">${e(String(p.email))}</a>  ${c('(click to copy)')}`),
    k('hire', a('/hire/', 'services, selected work, how a project runs', 'hire')),
    k('brief', a('/hire/brief/', 'four questions, no call needed', 'write')),
    k('call', a(String(p.bookACall), 'cal.com/shoryavardhaan', 'book')),
    ...(p.profiles as string[]).map((u, i) => k(i ? '' : 'profiles', a(u, u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')))), '',
    h('## about'), e(d.hero), '', ...d.about.flatMap(t => [e(t), '']),
    h(`## projects (${d.projects.length})`),
    ...d.projects.flatMap(x => [
      `<span class="k">${e(x.title.toLowerCase())}</span>  ${e(x.tagline)}${x.featured ? '' : '  ' + c('side project')}`,
      ...(x.question ? [`  ${c('q')}      ${e(x.question)}`] : []),
      `  ${c('when')}   ${e([x.period || x.year, x.statusLabel, x.role].filter(Boolean).join(' · '))}`,
      ...(x.stack.length ? [`  ${c('stack')}  ${e(x.stack.join(', '))}`] : []),
      ...(x.stats.length ? [`  ${c('facts')}  ${e(x.stats.map(s => `${s.value} ${s.label}`).join(' · '))}`] : []),
      `  ${c('links')}  ${[a(rel(x.url, site), 'case study', 'read'), ...Object.entries(x.links).map(([t, u]) => a(u!, t))].join('  ')}`, '',
    ]),
    h('## experience'),
    ...d.experience.flatMap(x => [
      `<span class="${x.ongoing ? 'g' : 'c'}">${x.ongoing ? '*' : '|'}</span> <span class="k">${e(x.name.toLowerCase())}</span>  ${c(x.type)}`,
      ...x.roles.map(r => `  ${e(r.role.toLowerCase())}  ${c(r.period)}`),
      `  ${e(x.desc)}`,
      ...x.links.map(l => `  ${c('proof')} ${a(l.url, l.label, 'open')}`), '',
    ]),
    h('## highlights'),
    ...d.highlights.flatMap(x => [`<span class="k">${e(x.title || x.meta)}</span>  ${c(x.meta)}`, `  ${e(x.text)}${x.stat ? '  ' + `<span class="g">${e(x.stat)}</span>` : ''}${x.url ? '  ' + a(rel(x.url, site), rel(x.url, site).replace(/^https?:\/\//, '').replace(/\/$/, '') || '/', 'read') : ''}`, ...x.sources.map(s => `  ${c('proof')} ${a(s.url, s.label, 'open')}`)]), '',
    h(`## writing (${d.posts.length})`),
    ...d.posts.flatMap(x => [`${c(x.dateLabel.padEnd(12, ' '))}${a(rel(x.url, site), x.title, 'read')}  ${c(x.external ? `on ${x.platform}` : `${x.readMinutes} min`)}`, `${' '.repeat(12)}${e(x.subtitle)}`]), '',
    h('## stack'),
    ...d.stack.map(x => k(x.name.toLowerCase(), e(x.line))), k('tools', e(d.tools.join(', '))), '',
    h('## for agents'),
    k('page', a('/agents/', '/agents/', 'read')), k('json', a('/agents.json', '/agents.json', 'read')),
    k('llms', `${a('/llms.txt', '/llms.txt', 'read')}  ${a('/llms-full.txt', '/llms-full.txt', 'read')}`), k('rss', a('/blog/feed.xml', '/blog/feed.xml', 'rss')), '',
    c('# same site, for machines. flip back to human up top.'),
  ]
}
