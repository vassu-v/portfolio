// Home-page behaviour that isn't owned by a section: spring --ease, theme toggle (`t`, ignored during
// the intro), agent cursor, CRT grid field, footer clock, lifted header. Sections bring their own
// scripts (src/components/home/**). Shared by all home owners; edit with care.
import { applySoftEase, prefersReducedMotion } from '../motion'
import { initThemeToggle } from '../theme'
import { initCursor } from '../cursor'
import { initGridCrt } from '../crt'
import { startClock } from '../clock'
import { initOrb } from '../orb'
import { initSound } from '../sound'
import { initFeel } from '../feel'

export const introRunning = () => document.documentElement.classList.contains('intro-on')

export function initHomeShell(): void {
  const reduce = prefersReducedMotion()
  applySoftEase()
  initThemeToggle({ ignore: introRunning })
  initSound()
  initCursor({ clickables: 'a,button' })
  const hdr = document.querySelector('header')!
  addEventListener('scroll', () => hdr.classList.toggle('lifted', scrollY > 12), { passive: true })
  startClock()
  initGridCrt(reduce)
  initOrb(reduce)
  initFeel(reduce)
}
