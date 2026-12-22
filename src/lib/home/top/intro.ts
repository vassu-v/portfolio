// The intro: "Hello" in ten languages, then "Hi, I'm Shorya." with the avatar sliding in, then both
// glide into the hero's id row. A click, Escape or 15 s skips it; scrolling (wheel, swipe, scroll
// keys) fast-forwards to the glide instead. The glide is frame-driven and chases the row's live
// position, so scrolling mid-glide carries the name along instead of landing it in a stale spot.
// After it lands, the sub-line drops out from behind the name. Finishing emits home:intro-done,
// starts the reveals and fades the portrait in.
import { emit } from '../../events'
import { SPRING_SOFT, lerp, wait } from '../../motion'
import { startReveals } from '../../reveal'
import { revealAvatar } from './portrait'

const HELLOS = ['Hello', 'नमस्ते', 'নমস্কার', 'Hola', 'こんにちは']
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
let done = false

/** the soft spring's curve as numbers, so a frame loop can follow it */
const CURVE = SPRING_SOFT.easing.slice(7, -1).split(',').map(Number)
const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t)) * (CURVE.length - 1), i = Math.floor(x)
  return i >= CURVE.length - 1 ? 1 : lerp(CURVE[i]!, CURVE[i + 1]!, x - i)
}

/** Glide each [from, to] pair: start where `from` is, end on `to`'s live rect, re-read every frame. */
function glide(pairs: [HTMLElement, HTMLElement][], duration: number): Promise<void> {
  const starts = pairs.map(([f]) => f.getBoundingClientRect())
  pairs.forEach(([f]) => { f.style.transformOrigin = '0 0'; f.style.willChange = 'transform' })
  return new Promise(res => {
    const t0 = performance.now()
    const frame = (now: number) => {
      const k = ease((now - t0) / duration)
      pairs.forEach(([f, to], i) => {
        const a = starts[i]!, b = to.getBoundingClientRect(), s = lerp(1, b.height / a.height, k)
        f.style.transform = `translate(${lerp(0, b.left - a.left, k)}px,${lerp(0, b.top - a.top, k)}px) scale(${s})`
      })
      if (now - t0 < duration && !done) requestAnimationFrame(frame); else res()
    }
    requestAnimationFrame(frame)
  })
}

/** The line under the name slides down out from behind it (clipped at the name's bottom edge). */
function dropSubline(): void {
  const sub = document.querySelector<HTMLElement>('.idrow .sl')
  sub?.animate([{ transform: 'translateY(-100%)', clipPath: 'inset(100% 0 -6px 0)' }, { transform: 'none', clipPath: 'inset(0 0 -6px 0)' }],
    { duration: SPRING_SOFT.duration, easing: SPRING_SOFT.easing })
}

function settle(): void {
  history.scrollRestoration = 'auto' // the intro holds the page at the top; afterwards Back remembers your place again
  revealAvatar()
  startReveals()
  emit('home:intro-done')
}

/** Skip straight to the page (reduced motion, machine mode, or after a skip). */
export function finishIntro(): void {
  if (done) return
  done = true
  document.documentElement.classList.remove('intro-on'); document.body.style.overflow = ''
  $('intro').classList.add('gone')
  settle()
}

function setWord(word: HTMLElement, t: string, final = false): void {
  word.classList.toggle('final', final)
  word.querySelector('.w')?.remove()
  const s = document.createElement('span'); s.className = 'w'; s.textContent = t
  word.appendChild(s)
}

export async function runIntro(): Promise<void> {
  const intro = $('intro'), word = $('word'), avI = $('avI'), idrow = $('idrow')
  history.scrollRestoration = 'manual'; scrollTo(0, 0)
  document.documentElement.classList.add('intro-on'); document.body.style.overflow = 'hidden'
  const skip = () => {
    if (done) return
    intro.style.transition = 'opacity .3s'; intro.style.opacity = '0'
    setTimeout(finishIntro, 300)
  }
  // scrolling means "get me to the page": cut the waits short and go straight to the glide
  let hurry = false, wake = () => {}
  const pause = (ms: number) => hurry ? Promise.resolve() : new Promise<void>(r => { const t = setTimeout(r, ms); wake = () => { clearTimeout(t); r() } })
  const SCROLL_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'End', 'ArrowUp', 'PageUp', 'Home'])
  const fastForward = () => { if (!hurry) { hurry = true; wake() } }
  const onKey = (e: KeyboardEvent) => { if (SCROLL_KEYS.has(e.key)) { e.preventDefault(); fastForward() } else skip() }
  addEventListener('wheel', fastForward, { passive: true }); addEventListener('touchmove', fastForward, { passive: true })
  addEventListener('keydown', onKey); intro.addEventListener('click', skip, { once: true }); setTimeout(skip, 15000)
  const unhook = () => { removeEventListener('wheel', fastForward); removeEventListener('touchmove', fastForward); removeEventListener('keydown', onKey) }

  await pause(500)
  for (const w of HELLOS.slice(1)) { if (done || hurry) break; setWord(word, w); await pause(230) }
  if (done) return unhook()
  setWord(word, "Hi, I'm Shorya.", true); await (hurry ? wait(320) : pause(750))
  avI.classList.add('in'); await (hurry ? wait(520) : pause(650))
  unhook()
  if (done) return

  // glide the avatar + line into the hero row; the page can scroll from here on
  const glided = glide([[avI, $('avT')], [word.querySelector<HTMLElement>('.w')!, $('hiT')]], Math.max(1250, SPRING_SOFT.duration))
  intro.classList.add('clear'); document.documentElement.classList.remove('intro-on'); document.body.style.overflow = ''
  idrow.style.opacity = '0'
  await glided
  idrow.style.opacity = ''
  if (done) return // skipped mid-glide: finishIntro already settled
  done = true; intro.classList.add('gone')
  dropSubline()
  settle()
}
