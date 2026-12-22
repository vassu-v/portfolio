// home-top boot: wire the pills, apply the saved mode, then run (or skip) the intro.
import { prefersReducedMotion } from '../../motion'
import { STORAGE } from '../../../data/site'
import { finishIntro, runIntro } from './intro'
import { applyMode, initModePill } from './mode'
import { initMail, initResume, setAge } from './pills'
import './portrait' // starts loading the cut-out photo right away

export function bootHomeTop(): void {
  initMail(); initResume(); setAge()
  const mode = initModePill()
  applyMode(mode)
  // the hello intro plays once per tab: reloads, the back button and coming back from another page
  // in the same tab go straight to the page; a new tab (or the link opened elsewhere) plays it again
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  let internal = false
  try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin } catch { /* bad referrer */ }
  let seen = false
  try { seen = sessionStorage.getItem(STORAGE.intro) === '1'; sessionStorage.setItem(STORAGE.intro, '1') } catch { /* storage blocked */ }
  const skip = seen || nav?.type === 'back_forward' || (nav?.type !== 'reload' && internal)
  if (mode === 'human' && !prefersReducedMotion() && !skip) void runIntro()
  else finishIntro()
}
