// Home Writing list: on fine pointers, hovering a post shows a small floating preview (cover, subtitle,
// length) that trails the cursor. The loop only runs while the card is catching up. Owner: home-lower.
import { clamp } from '../../motion'

export function initWritingPeek(): void {
  const pk = document.getElementById('wpk'), list = document.getElementById('posts')
  if (!pk || !list || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
  const im = pk.querySelector('img')!, sub = pk.querySelector('p')!, len = pk.querySelector('span')!
  const rows = [...list.querySelectorAll<HTMLAnchorElement>('a[data-sub]')]
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, warmed = false
  const loop = () => {
    x += (tx - x) * .15; y += (ty - y) * .15
    pk.style.transform = `translate(${x}px,${y}px)`
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0
  }
  list.addEventListener('mousemove', e => {
    tx = Math.min(e.clientX + 28, innerWidth - 300); ty = clamp(e.clientY - 70, 70, innerHeight - pk.offsetHeight - 16)
    if (!raf) raf = requestAnimationFrame(loop)
  }, { passive: true })
  // fetch the covers once the pointer reaches the list, so the first preview isn't empty
  list.addEventListener('mouseenter', () => {
    if (warmed) return; warmed = true
    rows.forEach(r => { if (r.dataset.hero) new Image().src = r.dataset.hero })
  })
  rows.forEach(r => {
    r.addEventListener('mouseenter', () => {
      const h = r.dataset.hero
      im.hidden = !h; if (h && im.getAttribute('src') !== h) im.src = h
      sub.textContent = r.dataset.sub ?? ''; len.textContent = r.dataset.len ?? ''
      if (!pk.classList.contains('on')) { x = tx; y = ty; pk.style.transform = `translate(${x}px,${y}px)` }
      pk.classList.add('on')
    })
    r.addEventListener('mouseleave', () => pk.classList.remove('on'))
  })
}
