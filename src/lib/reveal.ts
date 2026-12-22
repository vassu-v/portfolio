// `.rv` elements blur/fade up the first time they scroll into view. Elements that enter together are
// staggered 60 ms apart (max 8 steps). The stagger delay is removed once the reveal has finished, so it
// never leaks into later transitions (hover backgrounds, slides) on the same element.
import { riseWords } from './feel'
let io: IntersectionObserver | null = null
/** Long article bodies: a share of their height can be more than a whole phone screen, so these show as
 *  soon as they pass the bottom edge. */
let tall: IntersectionObserver | null = null
const proxyOf = new WeakMap<Element, HTMLElement>()
const REVEAL_MS = 1100

/** Observe every `.rv` not yet revealed. Safe to call again (e.g. after the home intro or a mode switch). */
export function startReveals(threshold = .08): void {
  // The blur lives here and not in the CSS: as a resting style it gave every hidden block on the page its own
  // filter layer, which held up the first paint. Not on phones, and not on blocks taller than the screen.
  const soft = innerWidth > 600 && !matchMedia('(prefers-reduced-motion: reduce)').matches
  const show = (es: IntersectionObserverEntry[], o: IntersectionObserver) => {
    let i = 0
    for (const e of es) {
      if (!e.isIntersecting) continue
      o.unobserve(e.target)
      const el = proxyOf.get(e.target) ?? (e.target as HTMLElement)
      if (el.classList.contains('in')) continue // already there: we came back to this spot (home/place.ts)
      const delay = Math.min(i++, 8) * 60
      if (el.classList.contains('rise') && !matchMedia('(prefers-reduced-motion: reduce)').matches) riseWords(el)
      el.style.transitionDelay = delay + 'ms'
      el.classList.add('in')
      if (soft && !el.classList.contains('rise') && el.offsetHeight < innerHeight)
        el.animate({ filter: ['blur(5px)', 'blur(0)'] }, { duration: 1080, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })
      setTimeout(() => { el.style.transitionDelay = '' }, delay + REVEAL_MS)
    }
  }
  io ??= new IntersectionObserver(show, { threshold })
  tall ??= new IntersectionObserver(show, { rootMargin: '0px 0px -6% 0px' })
  // a masked heading (.rise) starts fully clipped, which the observer counts as not visible, so its
  // parent is watched in its place
  document.querySelectorAll<HTMLElement>('.rv:not(.in)').forEach(el => {
    const t = el.classList.contains('rise') && el.parentElement ? el.parentElement : el
    if (t !== el) proxyOf.set(t, el)
    ;(t.offsetHeight > innerHeight ? tall : io)!.observe(t)
  })
}
