// Segmented pill with a sliding thumb (blog categories, project stacks). `.seg > .thumb + button*`.
import { prefersReducedMotion } from '../motion'

export interface SegApi { set: (b: HTMLButtonElement) => void; place: (instant?: boolean) => void }

export function seg(el: HTMLElement, onPick: (b: HTMLButtonElement) => void, reduce = prefersReducedMotion()): SegApi {
  const thumb = el.querySelector<HTMLElement>('.thumb')!
  const btns = () => [...el.querySelectorAll<HTMLButtonElement>('button:not([hidden])')]
  const place = (instant?: boolean) => {
    const on = btns().find(b => b.classList.contains('on')); if (!on) return
    if (instant) { thumb.style.transition = 'none'; requestAnimationFrame(() => (thumb.style.transition = '')) }
    thumb.style.width = on.offsetWidth + 'px'; thumb.style.transform = `translateX(${on.offsetLeft}px)`
  }
  const set = (b: HTMLButtonElement) => {
    el.querySelectorAll<HTMLButtonElement>('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)) })
    place(); b.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }
  el.addEventListener('click', e => { const b = (e.target as Element).closest('button'); if (!b) return; set(b); onPick(b) })
  const ovf = () => { const o = el.scrollWidth > el.clientWidth + 2; el.classList.toggle('ovf', o); el.classList.toggle('end', o && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) }
  el.addEventListener('scroll', ovf, { passive: true })
  new ResizeObserver(() => { place(true); ovf() }).observe(el)
  document.fonts?.ready.then(() => place(true))
  return { set, place }
}
