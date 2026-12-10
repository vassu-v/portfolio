// home-top boot: wire the pills, apply the saved mode, then run (or skip) the intro.
import { prefersReducedMotion } from '../../motion'
import { finishIntro, runIntro } from './intro'
import { applyMode, initModePill } from './mode'
import { initMail, initResume, setAge } from './pills'
import './portrait' // starts loading the cut-out photo right away

export function bootHomeTop(): void {
  initMail(); initResume(); setAge()
  const mode = initModePill()
  applyMode(mode)
  // the hello intro plays on a fresh visit and on reload; coming back from another page of the site
  // (a link or the back button) goes straight to the page
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  let internal = false
  try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin } catch { /* bad referrer */ }
  const skip = nav?.type === 'back_forward' || (nav?.type !== 'reload' && internal)
  if (mode === 'human' && !prefersReducedMotion() && !skip) void runIntro()
  else finishIntro()
}
