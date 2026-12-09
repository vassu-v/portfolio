// Floating hero preview on post rows: eases after the pointer, shows the row's hero image.
// Desktop only (hover + fine pointer); CSS also hides it on (hover:none).
import { clamp } from '../motion'

export function initPeek(): void {
  const pk = document.getElementById('peek')
  if (!pk || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
  const im = pk.querySelector('img')!
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0
  const loop = () => {
    x += (tx - x) * .15; y += (ty - y) * .15
    pk.style.transform = `translate(${x}px,${y}px)`
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0
  }
  addEventListener('mousemove', e => {
    tx = Math.min(e.clientX + 28, innerWidth - 270); ty = clamp(e.clientY - 80, 70, innerHeight - 320)
    if (!raf) raf = requestAnimationFrame(loop)
  }, { passive: true })
  document.querySelectorAll<HTMLElement>('.pr[data-hero]').forEach(r => {
    r.addEventListener('mouseenter', () => { if (im.getAttribute('src') !== r.dataset.hero) im.src = r.dataset.hero!; x = tx; y = ty; pk.classList.add('on') })
    r.addEventListener('mouseleave', () => pk.classList.remove('on'))
  })
}
