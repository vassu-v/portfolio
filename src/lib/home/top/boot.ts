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
  if (mode === 'human' && !prefersReducedMotion()) void runIntro()
  else finishIntro()
}
