// Stack card: what each tool tile expands into, and the chip row. Owner: home-bento.
export type ToolKey = 'react' | 'python' | 'three' | 'hw' | 'ui' | 'llm'
export interface Tool { name: string; line: string; tags: string[]; proj: [name: string, url: string][] }
export const TOOLS: Record<ToolKey, Tool> = {
  react: { name: 'React', line: 'UI for most things I ship.', tags: ['react', 'javascript', 'vercel'], proj: [['Buy4Chai', 'https://land-chai.vercel.app/']] },
  python: { name: 'Python', line: 'Research code, agents and the backends behind them.', tags: ['python', 'llm'], proj: [['Planning Research', 'https://zenodo.org/records/18196407'], ['SarkarSathi', 'https://github.com/vassu-v/india-innovates-CivicNTech']] },
  three: { name: 'Three.js', line: 'The 3D room this portfolio used to be.', tags: ['three.js', 'javascript'], proj: [['The pixel budget', '/blog/pixel-budget']] },
  hw: { name: 'Hardware', line: 'Microcontrollers, IR and things that blink.', tags: ['arduino', 'embedded'], proj: [['LiFi Mesh', 'https://github.com/vassu-v/D-LiFi-Proto']] },
  ui: { name: 'UI design', line: 'Landing pages and design systems for clients.', tags: ['react', 'javascript'], proj: [['Buy4Chai', 'https://land-chai.vercel.app/']] },
  llm: { name: 'LLM agents', line: 'Agents that do real work, and research on where they break.', tags: ['llm', 'claude', 'python', 'node'], proj: [['Switchyard', 'https://github.com/vassu-v/agent-supervisor-multiprovider_mcp'], ['SarkarSathi', 'https://github.com/vassu-v/india-innovates-CivicNTech'], ['Planning Research', 'https://zenodo.org/records/18196407']] },
}
import { siJavascript, siReact, siPython, siNodedotjs, siThreedotjs, siVercel, siArduino, siC, siClaude } from 'simple-icons'
/** a plain spark for "llm agents", which has no brand mark */
const SPARK = 'M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z'
/** [data-t, label, 24x24 icon path] in display order; icons are inlined at build time */
export const CHIPS: [string, string, string][] = [
  ['javascript', 'javascript', siJavascript.path], ['react', 'react', siReact.path], ['python', 'python', siPython.path],
  ['node', 'node', siNodedotjs.path], ['three.js', 'three.js', siThreedotjs.path], ['vercel', 'vercel', siVercel.path],
  ['arduino', 'arduino', siArduino.path], ['embedded', 'embedded c', siC.path], ['llm', 'llm agents', SPARK], ['claude', 'claude code', siClaude.path],
]
