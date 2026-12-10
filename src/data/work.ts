// Home "Work" rows (and machine mode's ## projects). Owner: home-lower.
// imgs are file names under /img/projects/ (the hover fan shows the first three).
export type WorkLinkKind = 'live' | 'source' | 'paper'
export interface WorkItem {
  name: string
  /** case study slug under /projects/ (rows open it on click) */
  slug: string | null
  q: string
  side: string
  imgs: string[]
  links: [WorkLinkKind, string][]
}
export const WORK_IMG_BASE = '/img/projects/'
export const WORK: WorkItem[] = [
  { name: 'Buy4Chai', slug: 'buy4chai', q: 'How do Indian devs get paid when Stripe says no?', side: '15★ · 2026', imgs: ['buy4chai_live.webp', 'buy4chai_community.webp', 'buy4chai_readme.webp'], links: [['live', 'https://land-chai.vercel.app/'], ['source', 'https://github.com/vassu-v/Buy4Chai']] },
  { name: 'SarkarSathi', slug: 'sarkarsathi', q: 'Can a citizen complaint survive a municipal office?', side: 'top 1,000 / 26k', imgs: ['sarkarsathi_cm.webp'], links: [['source', 'https://github.com/vassu-v/india-innovates-CivicNTech']] },
  { name: 'LiFi Mesh', slug: 'lifi-network', q: 'What if street lamps carried messages when towers fail?', side: 'multi-hop · 2025', imgs: ['lifi_exhibit.webp', 'lifi_slide.webp', 'lifi_report.webp'], links: [['source', 'https://github.com/vassu-v/D-LiFi-Proto']] },
  { name: 'Switchyard', slug: 'switchyard', q: 'What if one terminal could steer every coding agent?', side: '2★ · 2026', imgs: [], links: [['source', 'https://github.com/vassu-v/agent-supervisor-multiprovider_mcp']] },
  { name: 'Gitling', slug: 'gitling', q: 'What if GitHub looked the way you wanted it to?', side: 'pwa + extension · 2026', imgs: [], links: [['live', 'https://gitling.truckcoding.workers.dev'], ['source', 'https://github.com/vassu-v/gh-restyle']] },
  { name: 'Planning Research', slug: 'planning-research', q: 'Does a high success rate mean the agent understood?', side: 'zenodo · 2026', imgs: ['preprint.webp'], links: [['paper', 'https://zenodo.org/records/18196407']] },
]
