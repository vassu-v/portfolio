// Commit map: live from the jogruber API, the build-time cache (/data/github.json) as the fallback.
// Count-up when the number scrolls into view, a hover tooltip (mouse only), and on phones the
// scrollable map starts at its newest end.
import { GITHUB_USER } from '../../../data/site'

interface Day { d: string; c: number; l: number }
interface Jogruber { contributions: { date: string; count: number; level: number }[]; total: { lastYear: number } }
interface Cache { days: Day[]; total: number }

const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const get = <T>(u: string, ms: number): Promise<T> =>
  fetch(u, { signal: AbortSignal.timeout(ms) }).then(r => { if (!r.ok) throw r.status; return r.json() as Promise<T> })

export function initGraph(gEl: HTMLElement, count: HTMLElement, tip: HTMLElement): void {
  const toEnd = () => { if (gEl.scrollWidth > gEl.clientWidth) gEl.scrollLeft = gEl.scrollWidth }
  addEventListener('resize', toEnd)

  function countUp(total: number) {
    const o = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      o.disconnect()
      let s0: number | null = null
      const run = (t: number) => {
        s0 ??= t
        const k = Math.min(1, (t - s0) / 1100), q = 1 - Math.pow(1 - k, 4)
        count.textContent = Math.round(total * q).toLocaleString('en-IN')
        if (k < 1) requestAnimationFrame(run)
      }
      requestAnimationFrame(run)
    })
    o.observe(count)
  }

  function render(days: Day[], total: number) {
    const pad = new Date(days[0]!.d + 'T00:00:00').getDay()
    gEl.innerHTML = '<i class="pad"></i>'.repeat(pad) + days.map(x =>
      `<i class="${x.l ? 'l' + Math.min(4, x.l) : ''}" data-tip="${x.c ? x.c : 'No'} contribution${x.c === 1 ? '' : 's'} on ${fmt(x.d)}"></i>`).join('')
    requestAnimationFrame(toEnd)
    countUp(total)
  }

  get<Jogruber>(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`, 4500)
    .then((j): Cache => ({ days: j.contributions.map(x => ({ d: x.date, c: x.count, l: x.level })), total: j.total.lastYear }))
    .catch(() => get<Cache>('/data/github.json', 4000).then(j => ({ days: j.days, total: j.total })))
    .then(({ days, total }) => { if (days?.length) render(days, total) })
    .catch(() => {})

  gEl.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return
    const c = (e.target as Element).closest<HTMLElement>('i')
    if (!c) return
    tip.textContent = c.dataset.tip ?? ''
    const r = c.getBoundingClientRect()
    tip.style.left = r.left + r.width / 2 + 'px'
    tip.style.top = r.top + 'px'
    tip.classList.add('on')
  })
  gEl.addEventListener('pointerleave', () => tip.classList.remove('on'))
}
