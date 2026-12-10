// Machine mode: the same site as plain text lines. Projects (the home Work rows) and the newest posts
// are serialised into #machine[data-work] / [data-posts] at build time, experience comes from
// src/data/experience.ts; uptime is live. Nothing here is typed twice.
import { BIRTH, EMAIL } from '../../../data/site'
import type { WorkItem } from '../work-item'
import { EXPERIENCE } from '../../../data/experience'

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
/** One line per role branch, from src/data/experience.ts: ongoing first (green *), then past (|). */
function expLines(pad: number): string[] {
  const at = (y: [number, number]) => y[0] * 12 + y[1]
  return [...EXPERIENCE].sort((a, b) => Number(!!a.to) - Number(!!b.to) || at(b.from) - at(a.from)).map(b => {
    const role = b.roles.at(-1)!
    // current roles of an ongoing branch (the "→" ones), or the last two of a finished one
    const roles = (b.to ? b.roles.slice(-2) : b.roles.filter(r => /→/.test(r[1]))).map(r => r[0].toLowerCase()).join(', ')
    const when = b.to ? role[1] : `${b.from[0]} —`
    return `<span class="${b.to ? 'c' : 'g'}">${b.to ? '|' : '*'}</span> ${esc(b.name.toLowerCase().padEnd(pad > 12 ? 15 : 11, ' '))} ${esc(roles.padEnd(pad > 12 ? 27 : 0, ' '))} <span class="c">${esc(when)}</span>`
  })
}

/** [label "Mon YYYY", title, slug] */
export type MachinePost = [string, string, string]

export function machineText(posts: MachinePost[], WORK: WorkItem[]): string[] {
  const PAD = matchMedia('(max-width:600px)').matches ? 12 : 18
  const d = Math.floor((Date.now() - +BIRTH) / 864e5).toLocaleString('en-IN')
  return [
    `<span class="h"># Hi, I'm Shorya.</span>`,
    `<span class="k">name</span>      Shoryavardhaan`, `<span class="k">role</span>      student developer`, `<span class="k">based</span>     Kolkata, IN`, `<span class="k">uptime</span>    ${d} days`,
    `<span class="k">status</span>    <span class="g">● open to work</span>`, `<span class="k">contact</span>   <a href="#" data-copy data-cur="click to copy">${EMAIL}</a>  <span class="c">(click to copy)</span>`, ``,
    `<span class="h">## projects</span>`,
    ...WORK.flatMap(p => [
      `<span class="k">${p.name.toLowerCase().padEnd(PAD, ' ')}</span>${p.q}`,
      `${' '.repeat(PAD)}<span class="c">${p.side}</span>  ${p.links.map(([t, u]) => `<a href="${u}" target="_blank" data-cur="${t}">${t}</a>`).join('  ')}`,
    ]), ``,
    `<span class="h">## experience</span>`,
    ...expLines(PAD), ``,
    `<span class="h">## writing</span>`,
    ...posts.map(([label, title, slug]) => `${label.padEnd(PAD > 12 ? 10 : 9, ' ')}<a href="/blog/${slug}" data-cur="read">${title}</a>`), ``,
    `<span class="c"># same site, for machines. flip back to human up top.</span>`,
  ]
}

/** Fill #machine with staggered lines. */
export function renderMachine(el: HTMLElement): void {
  const posts = JSON.parse(el.dataset.posts || '[]') as MachinePost[]
  const work = JSON.parse(el.dataset.work || '[]') as WorkItem[]
  el.innerHTML = machineText(posts, work).map((l, i) => `<span class="ln" style="animation-delay:${Math.min(i, 40) * 22}ms">${l || '&nbsp;'}</span>`).join('')
}
