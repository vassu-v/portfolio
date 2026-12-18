// "Hire me" everywhere: one floating menu (Book a call / Email me) opened by any [data-hire] button,
// plus inline pill rows used on freelance items (Experience card, phone Experience row, Now card).
// Email opens Gmail's composer on desktop and the mail app on touch devices.
import { play } from './sound'
import { CAL, EMAIL } from '../data/site'

const SUBJECT = 'Freelance project'
const gmail = (s = SUBJECT) => `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${encodeURIComponent(s)}`
export const mailto = (s = SUBJECT) => `mailto:${EMAIL}?subject=${encodeURIComponent(s)}`
const touch = () => matchMedia('(hover: none)').matches
const emailHref = (s?: string) => (touch() ? mailto(s) : gmail(s))

/** inline pill row as an HTML string, for script-rendered markup */
export const hirePills = (s?: string) =>
  `<div class="hp-row"><a class="hp solid" href="${CAL}" target="_blank" rel="noopener" data-cur="book">Book a call</a>` +
  `<a class="hp" href="${emailHref(s)}" target="_blank" rel="noopener" data-cur="email">Email me</a></div>`

export function initHire(): void {
  // static markup ships a mailto: link; upgrade it to Gmail on desktop
  document.querySelectorAll<HTMLAnchorElement>('a[data-email]').forEach(a => { a.href = emailHref(a.dataset.email || undefined) })

  const menu = document.getElementById('hmenu')
  if (!menu) return
  let owner: HTMLElement | null = null
  const close = () => { if (menu.classList.contains('on')) play('close'); menu.classList.remove('on'); owner?.setAttribute('aria-expanded', 'false'); owner = null }
  const sheet = () => matchMedia('(max-width: 600px)').matches
  const open = (b: HTMLElement) => {
    play('open')
    if (sheet()) { menu.style.left = menu.style.top = ''; menu.classList.add('on'); owner = b; b.setAttribute('aria-expanded', 'true'); return }
    const r = b.getBoundingClientRect(), w = menu.offsetWidth || 260
    const left = Math.max(12, Math.min(r.left, innerWidth - w - 12))
    const below = r.bottom + 10 + menu.offsetHeight < innerHeight
    menu.style.left = `${left}px`
    menu.style.top = below ? `${r.bottom + 10}px` : `${Math.max(12, r.top - 10 - menu.offsetHeight)}px`
    menu.style.transformOrigin = below ? 'top left' : 'bottom left'
    menu.classList.add('on'); owner = b; b.setAttribute('aria-expanded', 'true')
    menu.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
  }
  document.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-hire]')
    if (b) { e.preventDefault(); owner === b ? close() : open(b); return }
    if (owner && !menu.contains(e.target as Node)) close()
  })
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && owner) { const b = owner; close(); b.focus() } })
  addEventListener('scroll', () => owner && !sheet() && close(), { passive: true })
  menu.addEventListener('click', e => { if ((e.target as Element).closest('a')) setTimeout(close, 120) })

  // Now card: tap the freelance line to reveal its buttons (hover does it on desktop)
  document.querySelectorAll<HTMLElement>('.now li.hire-li').forEach(li =>
    li.addEventListener('click', e => { if (!(e.target as Element).closest('a')) li.classList.toggle('open') }))
}
