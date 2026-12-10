// Easter eggs, for the curious only: nothing on the page points at them and none gets in the way.
//  - the browser console greets whoever opens it (developers read source; that's who'd hire me)
//  - typing words anywhere (not in a text field): "hire" opens the Hire menu, "sudo" is refused,
//    "hello" answers in a random language from the intro
import { toast } from './toast'
import { isTyping } from './theme'
import { EMAIL } from '../data/site'

const HELLOS = ['নমস্কার', 'नमस्ते', 'Hola', 'Bonjour', 'Ciao', 'こんにちは', '안녕하세요', 'Olá', 'Hallo', 'Привет']

export function initEggs(): void {
  console.log('%cHey, you opened the console.', 'font:600 14px system-ui;color:#39d353')
  console.log(`This site is plain Astro + TypeScript: github.com/vassu-v/portfolio\nIf you build things too, say hi: ${EMAIL}\n(Try typing "hire", "sudo" or "hello" on the page.)`)

  const WORDS: Record<string, () => void> = {
    hire: () => document.querySelector<HTMLElement>('[data-hire]')?.click(),
    sudo: () => toast('Nice try.', 1800),
    hello: () => toast(`${HELLOS[Math.floor(Math.random() * HELLOS.length)]} 👋`, 1800),
  }
  const longest = Math.max(...Object.keys(WORDS).map(w => w.length))
  let buf = ''
  addEventListener('keydown', e => {
    if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return
    buf = (buf + e.key.toLowerCase()).slice(-longest)
    for (const w in WORDS) if (buf.endsWith(w)) { buf = ''; WORDS[w]!(); break }
  })
}
