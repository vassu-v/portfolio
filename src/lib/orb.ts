// Link transition. Clicking a link that carries the ↗ arrow (.arw):
//   1. that arrow lifts off the link and grows, on its own,
//   2. a shaded green 3D orb swells up under it and the arrow lands on its face,
//   3. the orb keeps growing slowly, the arrow with it,
//   4+5. in one movement the orb turns and rolls toward the top-right, growing over the whole
//        screen, while the arrow slides over the curve and off its face.
// Same site: then we go; the next page starts covered (html.orb-in, set before paint by ORB_BOOT in
// Base.astro), and the page opens up on top of the green from the top-right corner.
// Other tab (target=_blank, e.g. GitHub, cal.com, the résumé PDF): the whole takeover plays here
// first, then the tab opens (still inside the click's user-activation window; if the browser blocks
// it, we go in this tab instead). When the visitor comes back, the page opens up over the green the same way.
// Skipped for modified clicks, downloads, in-page anchors, mailto, and reduced motion.
import { play } from './sound'
const KEY = 'orb.in'
// the takeover is laid out on a 3.7 s timeline (the ms in takeOver) and played in OUT ms
const SPAN = 3700, OUT = 1700, IN = 700
const BALL = 132, ARW = 60
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'

/** Inline <head> script: start covered when we arrived through the orb (with a 2.5 s safety), and
 *  skip the plain page transition (base.css) on both sides of an orb navigation. */
export const ORB_BOOT = `addEventListener('pagereveal',function(e){if(e.viewTransition&&document.documentElement.classList.contains('orb-in'))e.viewTransition.skipTransition()});addEventListener('pageswap',function(e){if(e.viewTransition&&document.querySelector('.orb3,.orb'))e.viewTransition.skipTransition()});try{if(sessionStorage.getItem('${KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('orb-in');setTimeout(function(){document.documentElement.classList.remove('orb-in')},2500)}sessionStorage.removeItem('${KEY}')}catch(e){}`

interface Orb { root: HTMLElement; ball: HTMLElement; hl: HTMLElement; arrow: HTMLElement; dec: HTMLElement }
function make(): Orb {
  const root = document.createElement('div')
  root.className = 'orb3'
  // .orb-arw is the arrow on its own (step 1); .orb-dec is the same arrow painted on the ball, so it
  // grows and turns with the ball from the moment it lands
  root.innerHTML = `<div class="orb-ball"><div class="orb-dec">${ARROW}</div><div class="orb-hl"></div></div><div class="orb-arw">${ARROW}</div>`
  document.body.appendChild(root)
  const q = (c: string) => root.querySelector<HTMLElement>(c)!
  return { root, ball: q('.orb-ball'), hl: q('.orb-hl'), arrow: q('.orb-arw'), dec: q('.orb-dec') }
}
const flat = (): HTMLElement => {
  const d = document.createElement('div')
  d.className = 'orb'
  document.body.appendChild(d)
  return d
}
/** distance from (x, y) to the farthest viewport corner */
const reach = (x: number, y: number) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4
const at = (x: number, y: number) => `translate(${x}px,${y}px)`
const done = (a: Animation) => a.finished.catch(() => {})
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

/** steps 1–5 from (x, y), where the clicked arrow is (size px). Resolves when the screen is covered. */
async function takeOver(o: Orb, x: number, y: number, size: number): Promise<void> {
  play('whoosh')
  // the arrow drifts in from the screen edge while it grows, so the whole orb is in view
  const m = BALL * .85, cl = (v: number, hi: number) => Math.min(Math.max(v, m), hi - m)
  const ox = cl(x, innerWidth), oy = cl(y, innerHeight)
  // then roll toward the top-right, far enough to feel like it goes somewhere
  const tx = ox + (innerWidth - ox) * .55, ty = Math.max(oy * .45, 60)
  const cover = (reach(tx, ty) * 2) / BALL * 1.04
  const opt = { duration: OUT, fill: 'forwards' as const }
  const k = (ms: number) => ms / SPAN // timings below are ms on the SPAN timeline
  const turn = 'cubic-bezier(.4,0,.35,1)' // one slow curve for the turn and the roll
  // 0–450 the arrow grows alone · 400–850 the orb swells under it, the arrow lands · 850–3700 all
  // at once: the orb rolls toward the top-right and keeps growing (slow, then faster) until it covers
  // the screen, while the arrow goes over the curve and off its face (gone by 2700)
  o.root.animate([
    { transform: `${at(x, y)} rotate(0deg)`, offset: 0, easing: 'cubic-bezier(.3,.7,.2,1)' },
    { transform: `${at(ox, oy)} rotate(0deg)`, offset: k(500) },
    { transform: `${at(ox, oy)} rotate(0deg)`, offset: k(850), easing: turn },
    // no spin in the screen plane: it would swing the arrow round to the right; the turn is the
    // arrow going over the curve toward the top-right
    { transform: `${at(tx, ty)} rotate(0deg)`, offset: 1 },
  ], opt)
  // grows the whole way: slowly while the arrow is on its face, faster and faster after
  const g = (f: number) => `scale(${(1 + (cover - 1) * f).toFixed(3)})`
  o.ball.animate([
    { transform: 'scale(0)', offset: 0 },
    { transform: 'scale(0)', offset: k(400), easing: 'cubic-bezier(.2,.9,.3,1.25)' },
    { transform: 'scale(1)', offset: k(850) },
    ...[[1300, .012], [1800, .03], [2250, .06], [2650, .11], [3000, .2], [3300, .36], [3550, .62]].map(([t, f]) => ({ transform: g(f!), offset: k(t!) })),
    { transform: g(1), offset: 1 },
  ], opt)
  o.hl.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: k(2800) }, { opacity: 0, offset: k(3500) }], opt)
  // the arrow on its own, then it lands (hands over to the painted one at the same size)
  const s0 = size / ARW
  o.arrow.animate([
    { transform: `scale(${s0})`, opacity: 1, offset: 0, easing: 'cubic-bezier(.3,.7,.2,1)' },
    { transform: 'scale(1.3)', opacity: 1, offset: k(450), easing: 'cubic-bezier(.5,0,.3,1)' },
    { transform: 'scale(1)', opacity: 1, offset: k(850) },
    { transform: 'scale(1)', opacity: 0, offset: k(870) },
    { transform: 'scale(1)', opacity: 0, offset: 1 },
  ], opt)
  // painted on the ball: rides the turn over the curve toward the top-right, foreshortening, off the face
  const e = ARW * .75
  const end = o.dec.animate([
    { transform: 'translate(0,0) rotate3d(1,1,0,0deg)', opacity: 0, offset: 0 },
    { transform: 'translate(0,0) rotate3d(1,1,0,0deg)', opacity: 0, offset: k(850) },
    { transform: 'translate(0,0) rotate3d(1,1,0,0deg)', opacity: 1, offset: k(870) },
    { transform: 'translate(0,0) rotate3d(1,1,0,0deg)', opacity: 1, offset: k(950), easing: 'cubic-bezier(.45,0,.55,1)' },
    { transform: `translate(${e * .65}px,${-e * .65}px) rotate3d(1,1,0,50deg)`, opacity: 1, offset: k(2250), easing: 'cubic-bezier(.4,0,.8,.6)' },
    { transform: `translate(${e}px,${-e}px) rotate3d(1,1,0,86deg)`, opacity: 0, offset: k(2700) },
    { transform: `translate(${e}px,${-e}px) rotate3d(1,1,0,86deg)`, opacity: 0, offset: 1 },
  ], opt)
  await done(end)
}

/** the way back: the orb stays as big as the screen; the page opens up on top of it, from the
 *  top-right corner the orb rolled into (a growing hole in the cover, an even-odd clip path) */
async function leave(cover: HTMLElement): Promise<void> {
  const W = innerWidth, H = innerHeight, R = Math.hypot(W, H) + 8
  const hole = (r: number) =>
    `path(evenodd, "M-10 -10 H${W + 10} V${H + 10} H-10 Z M${W - r} 0 A${r} ${r} 0 1 0 ${W + r} 0 A${r} ${r} 0 1 0 ${W - r} 0 Z")`
  const a = cover.animate({ clipPath: [hole(1), hole(R)] }, { duration: IN, easing: 'cubic-bezier(.65,0,.3,1)', fill: 'forwards' })
  await done(a)
  cover.remove()
}

/** resolves once this tab is in front again (right away if it never left) */
async function back(): Promise<void> {
  await wait(300)
  if (!document.hidden) return
  await new Promise<void>(r => {
    const f = () => { if (!document.hidden) { removeEventListener('visibilitychange', f); r() } }
    addEventListener('visibilitychange', f)
  })
  await wait(120)
}

export function initOrb(reduce: boolean): void {
  const html = document.documentElement
  if (html.classList.contains('orb-in')) {
    const c = flat()
    html.classList.remove('orb-in')
    if (reduce) c.remove()
    else requestAnimationFrame(() => void leave(c))
  }
  // back/forward cache: never come back to a covered page
  addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.orb,.orb3').forEach(n => n.remove()) })
  if (reduce || !('animate' in HTMLElement.prototype)) return

  let busy = false
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null
    if (!a || a.hasAttribute('download')) return
    const arw = a.querySelector<SVGElement>('.arw')
    if (!arw) return
    const url = new URL(a.href, location.href)
    if (!/^https?:$/.test(url.protocol)) return
    if (url.origin === location.origin && url.pathname === location.pathname && url.hash) return
    e.preventDefault()
    if (busy) return
    busy = true
    const newTab = a.target === '_blank'
    const r = arw.getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    arw.style.visibility = 'hidden' // it lifts off the link
    const o = make()
    void takeOver(o, x, y, Math.max(r.width, 10)).then(async () => {
      const go = () => {
        if (url.origin === location.origin) try { sessionStorage.setItem(KEY, '1') } catch {}
        location.href = url.href
      }
      if (!newTab) return go()
      const w = window.open(url.href, '_blank')
      if (!w) return go() // blocked: go in this tab
      try { w.opener = null } catch {}
      const c = flat()
      o.root.remove()
      await back()
      await leave(c)
      arw.style.visibility = ''
      busy = false
    })
  })
  addEventListener('pageshow', () => { busy = false; document.querySelectorAll<SVGElement>('.arw').forEach(a => (a.style.visibility = '')) })
}
