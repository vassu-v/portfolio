// Lightbox: images inside [data-zoom] open with a spring from where they sit, and fly back on close.
import { SPRING, EASE } from '../motion'

interface Lb extends HTMLDivElement { _img?: HTMLImageElement }

export function initLightbox(reduce: boolean): void {
  let lb: Lb | null = null
  function open(img: HTMLImageElement) {
    if (lb) return
    const fig = img.closest('figure'), cap = fig?.querySelector('figcaption')?.textContent || ''
    const el = document.createElement('div') as Lb
    lb = el
    el.className = 'lb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', img.alt || 'Image'); el.dataset.cur = 'close'
    el.innerHTML = `<figure><img alt=""></figure>`
    const big = el.querySelector('img')!; big.src = img.currentSrc || img.src; big.alt = img.alt
    if (cap) { const fc = document.createElement('figcaption'); fc.textContent = cap; el.firstChild!.appendChild(fc) }
    document.body.appendChild(el); el.tabIndex = -1; el.focus({ preventScroll: true })
    const from = img.getBoundingClientRect()
    const go = () => {
      el.classList.add('on')
      if (reduce) return
      const to = big.getBoundingClientRect(); if (!to.width) return
      big.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: SPRING.duration, easing: EASE })
    }
    if (big.complete) requestAnimationFrame(go); else big.addEventListener('load', go, { once: true })
    el._img = img
    el.addEventListener('click', close)
  }
  function close() {
    if (!lb) return
    const el = lb, big = el.querySelector('img')!, img = el._img!
    lb = null
    el.classList.remove('on')
    if (!reduce && img.isConnected) {
      const to = img.getBoundingClientRect(), from = big.getBoundingClientRect()
      if (from.width) big.animate([{ transform: 'none', transformOrigin: '0 0' }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width})`, transformOrigin: '0 0' }], { duration: Math.min(SPRING.duration, 650), easing: EASE, fill: 'forwards' })
    }
    setTimeout(() => el.remove(), reduce ? 0 : 450); img.focus?.({ preventScroll: true })
  }
  document.querySelectorAll<HTMLImageElement>('[data-zoom] img').forEach(img => {
    img.tabIndex = 0; img.setAttribute('role', 'button'); img.dataset.cur = 'zoom'
    img.addEventListener('click', () => open(img))
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img) } })
  })
  addEventListener('keydown', e => { if (e.key === 'Escape') close() })
}
