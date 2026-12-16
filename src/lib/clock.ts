// Footer: Kolkata time (#clk) plus what I'm probably doing at that hour (#clkst), refreshed every
// 15 s, and the email Copy button ([data-ftcopy]).
import { EMAIL } from '../data/site'
import { toast } from './toast'

export const kolkataTime = (d = new Date()) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(d)

const kolkataHour = (d = new Date()) =>
  Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23' }).format(d))

/** What I'm likely up to at a Kolkata hour (0–23). */
export function status(h: number): string {
  if (h < 6) return 'probably asleep'
  if (h < 9) return 'waking up slowly'
  if (h < 15) return 'away, replies in the evening'
  if (h < 20) return 'probably building something'
  return 'late-night coding'
}

export function startClock(el: HTMLElement | null = document.getElementById('clk')): void {
  const tick = () => {
    const c = el ?? document.getElementById('clk'); if (c) c.textContent = kolkataTime()
    const h = kolkataHour()
    const s = document.getElementById('clkst'); if (s) s.textContent = ` · ${status(h)}`
  }
  tick(); setInterval(tick, 15000)
  // How far Kolkata (UTC+5:30) is from the visitor; nothing when they share the time zone.
  const df = document.getElementById('clkdf'), diff = 330 + new Date().getTimezoneOffset()
  if (df && diff) {
    const m = Math.abs(diff), t = `${Math.floor(m / 60) ? Math.floor(m / 60) + 'h' : ''}${m % 60 ? ' ' + (m % 60) + 'm' : ''}`.trim()
    df.textContent = ` · ${t} ${diff > 0 ? 'ahead of' : 'behind'} you`
  }
  document.addEventListener('click', e => {
    const b = (e.target as Element).closest?.('[data-ftcopy]')
    if (!b) return
    void navigator.clipboard?.writeText(EMAIL)
    toast('Email copied')
    b.textContent = 'Copied'; b.classList.add('done')
    setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done') }, 1600)
  })
}
