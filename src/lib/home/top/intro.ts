// The intro: "Hello" in ten languages, then "Hi, I'm Shorya." with the avatar sliding in, then both
// glide (FLIP) into the hero's id row. Any key, a click or 15 s skips it. Finishing emits
// home:intro-done, starts the reveals and fades the portrait in.
import { emit } from '../../events'
import { HAS_LINEAR, SPRING_SOFT, wait } from '../../motion'
import { startReveals } from '../../reveal'
import { revealAvatar } from './portrait'

const HELLOS = ['Hello', 'नमस्ते', 'নমস্কার', 'Hola', 'Bonjour', 'Ciao', 'こんにちは', '안녕하세요', 'Hallo', 'Olá']
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
let done = false

function settle(): void {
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
  addEventListener('keydown', skip, { once: true }); intro.addEventListener('click', skip, { once: true }); setTimeout(skip, 15000)

  await wait(800)
  for (const w of HELLOS.slice(1)) { if (done) return; setWord(word, w); await wait(270) }
  if (done) return
  setWord(word, "Hi, I'm Shorya.", true); await wait(1200)
  avI.classList.add('in'); await wait(1100)
  if (done) return

  // FLIP the avatar + line into the hero row
  const pairs: [Element, Element][] = [[avI, $('avT')], [word.querySelector('.w')!, $('hiT')]]
  const anims = pairs.map(([from, to]) => {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), s = b.height / a.height
    ;(from as HTMLElement).style.transformOrigin = '0 0'
    return from.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${s})` }],
      { duration: Math.max(1250, SPRING_SOFT.duration), easing: HAS_LINEAR ? SPRING_SOFT.easing : 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' })
  })
  intro.classList.add('clear'); document.documentElement.classList.remove('intro-on'); document.body.style.overflow = ''
  idrow.style.opacity = '0'
  await Promise.race([Promise.all(anims.map(a => a.finished)), wait(1600)])
  idrow.style.opacity = ''
  if (done) return // skipped mid-glide: finishIntro already settled
  done = true; intro.classList.add('gone')
  settle()
}
