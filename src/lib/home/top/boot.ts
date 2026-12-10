// home-top boot: wire the pills, apply the saved mode, then run (or skip) the intro.
import { prefersReducedMotion } from '../../motion'
import { finishIntro, runIntro } from './intro'
import { applyMode, initModePill } from './mode'
import { initMail, initResume, setAge } from './pills'
import './portrait' // starts loading + cutting out the photo right away

export function bootHomeTop(): void {
  initMail(); initResume(); setAge()
  const mode = initModePill()
  applyMode(mode)
  // the hello intro plays once per visit (tab session); later loads and reloads go straight to the page
  let seen = false
  try { seen = sessionStorage.getItem('v4.intro') === '1'; sessionStorage.setItem('v4.intro', '1') } catch { /* storage blocked */ }
  if (mode === 'human' && !prefersReducedMotion() && !seen) void runIntro()
  else finishIntro()
}
