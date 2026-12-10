// `.rv` elements blur/fade up the first time they scroll into view. Elements that enter together are
// staggered 60 ms apart (max 8 steps). The stagger delay is removed once the reveal has finished, so it
// never leaks into later transitions (hover backgrounds, slides) on the same element.
let io: IntersectionObserver | null = null
const REVEAL_MS = 1100

/** Observe every `.rv` not yet revealed. Safe to call again (e.g. after the home intro or a mode switch). */
export function startReveals(threshold = .08): void {
  io ??= new IntersectionObserver(es => {
    let i = 0
    for (const e of es) {
      if (!e.isIntersecting) continue
      const el = e.target as HTMLElement, delay = Math.min(i++, 8) * 60
      io!.unobserve(el)
      el.style.transitionDelay = delay + 'ms'
      el.classList.add('in')
      setTimeout(() => { el.style.transitionDelay = '' }, delay + REVEAL_MS)
    }
  }, { threshold })
  document.querySelectorAll<HTMLElement>('.rv:not(.in)').forEach(el => io!.observe(el))
}
