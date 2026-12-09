// `.rv` elements blur/fade up the first time they scroll into view, staggered 60 ms (max 8 steps).
let io: IntersectionObserver | null = null

/** Observe every `.rv` not yet revealed. Safe to call again (e.g. after the home intro or a mode switch). */
export function startReveals(threshold = .08): void {
  io ??= new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io!.unobserve(e.target) }
  }), { threshold })
  document.querySelectorAll<HTMLElement>('.rv:not(.in)').forEach((el, i) => {
    el.style.transitionDelay = Math.min(i, 8) * 60 + 'ms'
    io!.observe(el)
  })
}
