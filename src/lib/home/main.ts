// The home page's single client entry. One module instead of one per component, so the browser
// fetches one file. Calls run in the same order the per-component scripts used to (document order).
import { bootHomeTop } from './top/boot'
import { startDays } from './bento/days'
import { initGraph } from './bento/graph'
import { initStack } from './bento/stack'
import { initHGraph } from './lower/hgraph'
import { initVGraph } from './lower/vgraph'
import { initWork } from './lower/work'
import { initWritingPeek } from './lower/writing'
import { initHomeShell } from './shell'
import { initHire } from '../hire'
import { initPlace } from './place'

const $ = (id: string) => document.getElementById(id)!
bootHomeTop()
startDays($('days'), $('dsec'))
initGraph($('graph'), $('gcount'), $('tip'))
initStack($('stk'))
initHGraph()
initVGraph()
initWork()
initWritingPeek()
initHomeShell()
initHire()
initPlace()

// Looping decorations (Stack visuals, the live dot, the HEAD dot) pause while their section is off
// screen, so a phone isn't animating things nobody can see (.idle in home.css).
const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('idle', !e.isIntersecting)))
document.querySelectorAll('.c-stack,#now,#hg,#vg').forEach(el => io.observe(el))
