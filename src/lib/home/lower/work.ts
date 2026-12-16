// Home Work rows: a row click opens its case study (or its first link), and on fine pointers a fan
// of up to three screenshots trails the cursor while a row is hovered. Owner: home-lower.
import type { WorkItem } from '../work-item'
import { on } from '../../events'

export function initWork(): void {
  const list = document.getElementById('rows')
  if (!list) return
  const WORK = JSON.parse(list.dataset.work || '[]') as WorkItem[]
  const rows = list.querySelectorAll<HTMLElement>('.row')
  rows.forEach(r => r.addEventListener('click', e => {
    if ((e.target as Element).closest('a')) return
    // click the row's "Case study" link, so the orb transition (lib/orb.ts) plays from its arrow
    const cs = r.querySelector<HTMLAnchorElement>('.ln a')
    if (cs) cs.click()
    else location.href = `/projects/${WORK[+r.dataset.p!]!.slug}/`
  }))

  const fan = document.getElementById('fan')
  if (!fan) return
  let fx = 0, fy = 0, ftx = 0, fty = 0
  addEventListener('mousemove', e => { ftx = e.clientX + 30; fty = e.clientY - 96 }, { passive: true })
  if (matchMedia('(hover:hover)').matches) {
    const loop = () => {
      fx += (ftx - fx) * .15; fy += (fty - fy) * .15
      fan.style.transform = `translate(${fx}px,${fy}px)`
      requestAnimationFrame(loop)
    }
    loop()
  }
  const hide = () => {
    fan.classList.remove('on')
    ;[...fan.children].forEach(im => { (im as HTMLElement).style.transform = 'scale(.7)' })
  }
  const show = (i: number) => {
    const p = WORK[i]!
    if (!p.imgs.length) return hide()
    fan.innerHTML = p.imgs.slice(0, 3).map(s => `<img src="${s}" alt="">`).join('')
    const n = fan.children.length
    requestAnimationFrame(() => {
      fan.classList.add('on')
      ;[...fan.children].forEach((el, k) => {
        const im = el as HTMLElement, o = k - (n - 1) / 2
        im.style.transform = `translate(${o * 24}px,${Math.abs(o) * 8}px) rotate(${o * 6}deg)`
        im.style.zIndex = String(9 - Math.abs(o))
      })
    })
  }
  rows.forEach(r => { r.addEventListener('mouseenter', () => show(+r.dataset.p!)); r.addEventListener('mouseleave', hide) })
  on('home:mode', hide)
}
