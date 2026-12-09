// Human/machine pill: sliding thumb, blur-swap of <main>, `m` shortcut, persisted in v4.mode.
import { STORAGE } from '../../../data/site'
import { emit, type HomeMode } from '../../events'
import { prefersReducedMotion } from '../../motion'
import { startReveals } from '../../reveal'
import { isTyping } from '../../theme'
import { introRunning } from '../shell'
import { renderMachine } from './machine'
import { revealAvatar } from './portrait'

const root = document.documentElement
const currentMode = (): HomeMode => (root.dataset.mode === 'machine' ? 'machine' : 'human')
let btns: HTMLButtonElement[] = []
let thumb: HTMLElement | null = null
let swapping = false

function placeThumb(): void {
  const on = btns.find(b => b.classList.contains('on'))
  if (!on || !thumb) return
  thumb.style.width = on.offsetWidth + 'px'
  thumb.style.transform = `translateX(${on.offsetLeft}px)`
}

function mark(m: HomeMode): void {
  btns.forEach(b => b.classList.toggle('on', b.dataset.mode === m))
  placeThumb()
}

/** Switch instantly (boot, reduced motion, and the middle of the swap). */
export function applyMode(m: HomeMode): void {
  root.dataset.mode = m
  localStorage.setItem(STORAGE.mode, m)
  btns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', String(b.dataset.mode === m)) })
  placeThumb()
  if (m === 'machine') renderMachine(document.getElementById('machine')!)
  else { startReveals(); revealAvatar() }
  emit('home:mode', m)
}

/** Switch with the blur-out / blur-in swap of <main>. */
export function setMode(m: HomeMode): void {
  if (swapping || m === currentMode()) return
  if (prefersReducedMotion()) { applyMode(m); return }
  swapping = true
  mark(m)
  const main = document.querySelector('main')!
  main.classList.add('swap')
  setTimeout(() => {
    applyMode(m)
    scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => { main.classList.remove('swap'); setTimeout(() => (swapping = false), 280) })
  }, 270)
}

export function initModePill(): HomeMode {
  const hm = document.querySelector<HTMLElement>('.hm')!
  thumb = hm.querySelector('.thumb')
  btns = [...hm.querySelectorAll<HTMLButtonElement>('button')]
  new ResizeObserver(placeThumb).observe(hm)
  btns.forEach(b => { new ResizeObserver(placeThumb).observe(b); b.onclick = () => setMode(b.dataset.mode as HomeMode) })
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e) || introRunning()) return
    if (e.key === 'm') setMode(currentMode() === 'human' ? 'machine' : 'human')
  })
  return (localStorage.getItem(STORAGE.mode) as HomeMode | null) === 'machine' ? 'machine' : 'human'
}
