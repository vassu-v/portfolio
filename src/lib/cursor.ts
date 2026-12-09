// The agent cursor: a green arrow that trails the pointer with a little lean, carrying a label from
// the nearest [data-cur] (or "click" over links/buttons, "shorya" elsewhere). Fine pointers only.
import { lerp, clamp } from './motion'

export interface CursorOptions {
  /** elements that read as "click" without a data-cur (home: 'a,button'; pages: 'a,button,summary') */
  clickables?: string
  /** drop the idle wobble (pages do this under prefers-reduced-motion; the home page never did) */
  still?: boolean
}

export function initCursor({ clickables = 'a,button', still = false }: CursorOptions = {}): void {
  const cur = document.getElementById('cur'), tag = document.getElementById('curTag')
  const arrow = cur?.querySelector<SVGElement>('.arrow')
  if (!cur || !tag || !arrow || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
  document.documentElement.classList.add('cur-on')
  let mx = -100, my = -100, cx = -100, cy = -100, vx = 0, rot = 0, label = 'shorya'
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY; cur.classList.add('on')
    const target = e.target as Element
    const t = target.closest<HTMLElement>('[data-cur]')
    const want = t ? t.dataset.cur! : target.closest(clickables) ? 'click' : 'shorya'
    if (want !== label) {
      label = want; tag.textContent = want
      tag.animate([{ transform: 'scale(.7)', opacity: .4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' })
    }
  }, { passive: true })
  document.addEventListener('mouseleave', () => cur.classList.remove('on'))
  const loop = (now: number) => {
    const nx = lerp(cx, mx, .32), ny = lerp(cy, my, .32)
    vx = lerp(vx, nx - cx, .25); cx = nx; cy = ny
    rot = lerp(rot, clamp(vx * 1.6, -22, 22) + (still ? 0 : Math.sin(now / 600) * 2.5), .18)
    cur.style.transform = `translate(${cx - 3}px,${cy - 2}px)`
    arrow.style.transform = `rotate(${rot}deg)`
    tag.style.rotate = `${rot * .35}deg`
    requestAnimationFrame(loop)
  }
  loop(performance.now())
}
