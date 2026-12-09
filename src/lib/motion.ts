// Motion primitives shared by every page. Ported from the old index.html / pages.js.
// Real damped-spring physics, sampled into a CSS linear() easing, so WAAPI and CSS transitions
// share one physical feel. Nothing here touches the DOM on import except `applySoftEase()`.

export interface Spring { easing: string; duration: number }

/** Integrate a damped spring (x: 0 -> 1) and sample it into `linear(...)` with 48 stops. */
export function springCurve(stiff = 120, damp = 19, mass = 1): Spring {
  let x = 0, v = 0, t = 0
  const dt = 1 / 240, pts = [0]
  while (t < 3) {
    const a = (-stiff * (x - 1) - damp * v) / mass
    v += a * dt; x += v * dt; t += dt; pts.push(x)
    if (t > .25 && Math.abs(x - 1) < .0008 && Math.abs(v) < .002) break
  }
  const n = 48, out: number[] = []
  for (let i = 0; i <= n; i++) out.push(+pts[Math.round(i / n * (pts.length - 1))]!.toFixed(4))
  out[n] = 1
  return { easing: `linear(${out.join(',')})`, duration: Math.round(t * 1000) }
}

export const SPRING = springCurve()
/** softer spring used for the global --ease and the intro glide */
export const SPRING_SOFT = springCurve(90, 19)
export const HAS_LINEAR = typeof CSS !== 'undefined' && CSS.supports('transition-timing-function', 'linear(0, 1)')
/** WAAPI easing: the spring when linear() is supported, else the old cubic-bezier */
export const EASE = HAS_LINEAR ? SPRING.easing : 'cubic-bezier(.22,1,.36,1)'

/** Swap the CSS `--ease` token for the soft spring (both pages did this on load). */
export function applySoftEase(root: HTMLElement = document.documentElement): void {
  if (HAS_LINEAR) root.style.setProperty('--ease', SPRING_SOFT.easing)
}

export const prefersReducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** ease-out cubic */
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

/** Animate with the shared spring (duration + easing), overridable per call. */
export const spring = (el: Element, frames: Keyframe[] | PropertyIndexedKeyframes, opt: KeyframeAnimationOptions = {}): Animation =>
  el.animate(frames, { duration: SPRING.duration, easing: EASE, ...opt })

/**
 * FLIP: measure `els`, run `mutate`, then spring every element that moved from its old box to its
 * new one. Hidden or detached elements are skipped. `stagger` adds that many ms per moved element.
 */
export function flip(els: Element[], mutate: () => void, stagger = 0): void {
  const first = new Map(els.map(e => [e, e.getBoundingClientRect()]))
  mutate()
  let i = 0
  els.forEach(e => {
    if (!e.isConnected || getComputedStyle(e).display === 'none') return
    const a = first.get(e)!, b = e.getBoundingClientRect()
    const dx = a.left - b.left, dy = a.top - b.top
    if (Math.abs(dx) + Math.abs(dy) > .5) spring(e, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { delay: stagger * i++ })
  })
}

/** Spring `el` from the box `from` into its current box `to` (scale + translate), e.g. a tile growing into a card. */
export function morph(el: Element, from: DOMRect, to: DOMRect, radius: [string, string] = ['12px', '16px']): Animation {
  const sx = from.width / to.width, sy = from.height / to.height
  return spring(el, [
    { transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${sx},${sy})`, borderRadius: radius[0] },
    { transform: 'none', borderRadius: radius[1] },
  ])
}

/** Rows that appear after a filter fade up (no FLIP: rows that stay keep still). */
export function fadeIn(els: Element[], reduce = prefersReducedMotion()): void {
  if (reduce) return
  els.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(i, 8) * 30, easing: EASE }))
}
