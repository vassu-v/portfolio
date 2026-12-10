// Machine mode: the same site as plain text lines. Projects (the home Work rows) and the newest posts
// are serialised into #machine[data-work] / [data-posts] at build time; uptime is live.
import { BIRTH, EMAIL } from '../../../data/site'
import type { WorkItem } from '../work-item'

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
    `<span class="g">*</span> 4mq.org         youth partner, consultant   <span class="c">2026 —</span>`,
    `<span class="g">*</span> bits&amp;bytes      kolkata fork lead           <span class="c">2026 —</span>`,
    `<span class="g">*</span> freelance       UI &amp; landing pages        <span class="c">2026 —</span>`,
    `<span class="c">|</span> beyond-rote     research &amp; outreach lead   <span class="c">Jan–Apr 2026</span>`,
    `<span class="c">|</span> utsavy          experience designer         <span class="c">Jun–Jul 2025</span>`, ``,
    `<span class="h">## now</span>`, `- leading the bits&amp;bytes Kolkata fork`, `- youth partner at 4MQ.org`, ``,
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
