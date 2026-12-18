// The agent cursor: a green arrow that trails the pointer with a little lean, carrying a label from
// the nearest [data-cur] (or "click" over links/buttons, "shorya" elsewhere). Fine pointers only.
// The label tag is out near the top of the page. Further down it tucks into the arrow and springs
// out only when there's something to say (a label other than "shorya"); it stays tucked while the
// page is scrolling, and waits a beat before tucking so it doesn't flicker between neighbours.
// Down the page it never switches to "shorya": with nothing to say it just tucks away.
import { lerp, clamp } from './motion'

export interface CursorOptions {
  /** elements that read as "click" without a data-cur (home: 'a,button'; pages: 'a,button,summary') */
  clickables?: string
  /** drop the idle wobble (pages do this under prefers-reduced-motion; the home page never did) */
  still?: boolean
}

const IDLE = 'shorya'

export function initCursor({ clickables = 'a,button', still = false }: CursorOptions = {}): void {
  const cur = document.getElementById('cur'), tag = document.getElementById('curTag')
  const arrow = cur?.querySelector<SVGElement>('.arrow')
  if (!cur || !tag || !arrow || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
  document.documentElement.classList.add('cur-on')
  let mx = -100, my = -100, cx = -100, cy = -100, vx = 0, rot = 0, label = IDLE
  let scrolling = false, scrollT = 0, tuckT = 0

  const labelAt = (el: Element | null): string => {
    if (!el) return IDLE
    const t = el.closest<HTMLElement>('[data-cur]')
    return t ? t.dataset.cur! : el.closest(clickables) ? 'click' : IDLE
  }
  const atTop = () => scrollY < innerHeight * .5
  const tucked = () => tag.classList.contains('tuck')

  const setLabel = (want: string) => {
    if (want === label) return
    label = want
    // down the page, going back to idle just tucks: the tag keeps its last word, never says "shorya"
    if (want === IDLE && !atTop()) return
    tag.textContent = want
    if (!tucked()) tag.animate([{ scale: '.7', opacity: .4 }, { scale: '1', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' })
  }
  const update = () => {
    const show = atTop() || (label !== IDLE && !scrolling)
    clearTimeout(tuckT)
    if (show && tag.textContent !== label) tag.textContent = label // back at the top after a tuck
    if (show) tag.classList.remove('tuck')
    else if (scrolling) tag.classList.add('tuck')
    else tuckT = window.setTimeout(() => tag.classList.add('tuck'), 300)
  }

  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY; cur.classList.add('on')
    setLabel(labelAt(e.target as Element)); update()
  }, { passive: true })
  addEventListener('scroll', () => {
    scrolling = true; update()
    clearTimeout(scrollT)
    scrollT = window.setTimeout(() => {
      scrolling = false
      // the page moved under a still cursor: read what's under it now
      setLabel(labelAt(document.elementFromPoint(mx, my))); update()
    }, 160)
  }, { passive: true })
  document.addEventListener('mouseleave', () => cur.classList.remove('on'))
  update()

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
