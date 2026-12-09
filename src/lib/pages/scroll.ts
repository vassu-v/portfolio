// Blog/projects scroll behaviour (one rAF-throttled handler, as in the old pages.js):
// lifted header, the reading segment in the header pill + phone read bar, contents highlighting.
import { clamp } from '../motion'

export function initPageScroll(reduce: boolean): void {
  const hdr = document.querySelector('header')!
  const rd = document.getElementById('rd'), readbar = document.getElementById('readbar')
  const h1 = document.querySelector('.ahead h1'), prose = document.querySelector('.post .body')
  const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')]
  const heads = tocLinks.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter((x): x is HTMLElement => !!x)
  let ticking = false
  function onScroll() {
    ticking = false
    hdr.classList.toggle('lifted', scrollY > 12)
    if (rd && h1 && prose) {
      hdr.classList.toggle('reading', h1.getBoundingClientRect().bottom < 60)
      const r = prose.getBoundingClientRect(), p = clamp((innerHeight * .4 - r.top) / Math.max(1, r.height - innerHeight * .4), 0, 1)
      rd.style.setProperty('--p', p.toFixed(4)); readbar?.style.setProperty('--p', p.toFixed(4))
    }
    if (heads.length) {
      let on = -1
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .3) on = i })
      tocLinks.forEach((a, i) => a.classList.toggle('on', i === on))
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }, { passive: true })
  addEventListener('resize', onScroll); onScroll()
  if (rd) rd.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  document.querySelectorAll<HTMLAnchorElement>('.mtoc a').forEach(a => a.addEventListener('click', () => { a.closest('details')!.open = false }))
}
