// "I've been Shorya for N days, Hh MMm SSs." ticker (old index.html "days alive").
import { BIRTH } from '../../../data/site'

export function startDays(days: HTMLElement, sec: HTMLElement): void {
  const tick = () => {
    const ms = Date.now() - +BIRTH, d = Math.floor(ms / 864e5)
    days.textContent = d.toLocaleString('en-IN')
    const rem = ms % 864e5, h = Math.floor(rem / 36e5), m = Math.floor(rem % 36e5 / 6e4), s = Math.floor(rem % 6e4 / 1e3)
    sec.textContent = `, ${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
  }
  setInterval(tick, 1000); tick()
}
