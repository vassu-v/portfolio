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
/** [data-t, label] in display order */
export const CHIPS: [string, string][] = [
  ['javascript', 'javascript'], ['react', 'react'], ['python', 'python'], ['node', 'node'], ['three.js', 'three.js'], ['vercel', 'vercel'],
  ['razorpay', 'razorpay / upi'], ['arduino', 'arduino'], ['embedded', 'embedded c'], ['llm', 'llm agents'], ['claude', 'claude code'], ['git', 'git'],
]
