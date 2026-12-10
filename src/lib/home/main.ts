// The home page's single client entry. One module instead of one per component, so the browser
// fetches one file. Calls run in the same order the per-component scripts used to (document order).
import { bootHomeTop } from './top/boot'
import { startDays } from './bento/days'
import { initGraph } from './bento/graph'
import { initStack } from './bento/stack'
import { initHGraph } from './lower/hgraph'
import { initVGraph } from './lower/vgraph'
import { initWork } from './lower/work'
import { initHomeShell } from './shell'
import { initHire } from '../hire'

const $ = (id: string) => document.getElementById(id)!
bootHomeTop()
startDays($('days'), $('dsec'))
initGraph($('graph'), $('gcount'), $('tip'))
initStack($('stk'))
initHGraph()
initVGraph()
initWork()
initHomeShell()
initHire()
