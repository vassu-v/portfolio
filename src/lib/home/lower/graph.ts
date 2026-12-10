// Pure helpers for the experience graphs, shared by the build (Experience.astro renders the phone
// rows) and the browser (the SVGs are drawn from live layout). Owner: home-lower.
import { EXPERIENCE, type Branch, type YM } from '../../../data/experience'
import { MON } from '../../text'

export type LanedBranch = Branch & { lane: number }

export const mkey = ([y, m]: YM): number => y * 12 + m

/** Greedy interval colouring: a lane frees up the month after its branch ends. */
export function assignLanes(list: readonly Branch[] = EXPERIENCE): { branches: LanedBranch[]; lanes: number } {
  const free: (number | null)[] = []
  const lane = new Map<string, number>()
  ;[...list].sort((p, q) => mkey(p.from) - mkey(q.from)).forEach(b => {
    let l = free.findIndex(end => end !== null && end < mkey(b.from))
    if (l < 0) { l = free.length; free.push(null) }
    lane.set(b.k, l)
    free[l] = b.to ? mkey(b.to) : null
  })
  return { branches: list.map(b => ({ ...b, lane: lane.get(b.k)! })), lanes: free.length }
}

/** "3mo ago", "1.5y ago", "this month", relative to the browser's clock. */
export function ago([y, m]: YM, now = new Date()): string {
  const d = (now.getFullYear() * 12 + now.getMonth()) - (y * 12 + m)
  if (d <= 0) return 'this month'
  if (d < 12) return `${d}mo ago`
  return `${(Math.round(d / 12 * 2) / 2).toString().replace('.0', '')}y ago`
}

/** "Jun – Jul 2025", "Jan 2026 – now". */
export function span(b: Branch): string {
  const [y0, m0] = b.from
  if (!b.to) return `${MON[m0]} ${y0} – now`
  const [y1, m1] = b.to
  return y0 === y1 ? `${MON[m0]} – ${MON[m1]} ${y1}` : `${MON[m0]} ${y0} – ${MON[m1]} ${y1}`
}

export interface LogEvent { t: number; k: string; kind: 'start' | 'end' }

/** Phone git log rows, newest first; on the same month a merge sits above a branch start. */
export function logEvents(list: readonly Branch[] = EXPERIENCE): LogEvent[] {
  const ev: LogEvent[] = []
  list.forEach(b => {
    ev.push({ t: mkey(b.from), k: b.k, kind: 'start' })
    if (b.to) ev.push({ t: mkey(b.to), k: b.k, kind: 'end' })
  })
  return ev.sort((a, b) => b.t - a.t || (a.kind === 'end' ? -1 : 1))
}

/** Left gutter of the phone log, room for main plus one column per lane. */
export const vGutter = (lanes: number): number => 22 + lanes * 18 + 14

/** The pulsing HEAD dot, an HTML span over the SVG so its fade runs on the compositor
 *  (an animated SVG circle repaints every frame). Browser only. */
export function headDot(host: HTMLElement, x: number, y: number, r: number): void {
  let d = host.querySelector<HTMLElement>(':scope > .headdot')
  if (!d) { d = document.createElement('span'); d.className = 'headdot'; d.setAttribute('aria-hidden', 'true'); host.appendChild(d) }
  d.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px`
}
