// Everything the old public/site/pages.js did on every blog/projects page, minus the page-specific
// widgets (blog filters + peek, project stack filter), which live with their pages.
import { applySoftEase, prefersReducedMotion } from '../motion'
import { initThemeToggle } from '../theme'
import { startClock } from '../clock'
import { initOrb } from '../orb'
import { initSound } from '../sound'
import { initFeel } from '../feel'
import { startReveals } from '../reveal'
import { initCursor } from '../cursor'
import { initFieldCrt } from '../crt'
import { initPageScroll } from './scroll'
import { initProse } from './prose'
import { initLightbox } from './lightbox'
import { ensureToast } from '../toast'

export function initPageShell(): void {
  const reduce = prefersReducedMotion()
  applySoftEase()
  initThemeToggle()
  initSound()
  startClock()
  ensureToast()
  startReveals(.06)
  initCursor({ clickables: 'a,button,summary', still: reduce })
  initFieldCrt(reduce)
  initPageScroll(reduce)
  initProse(reduce)
  initLightbox(reduce)
  initOrb(reduce)
  initFeel(reduce)
}
