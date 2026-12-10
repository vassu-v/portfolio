// Experience branches for the git-graph (desktop) and git-log (phones). Owner: home-lower.
// from/to are [year, monthIndex]; to: null = ongoing. Lanes, layout and relative labels are computed.
export type YM = [year: number, month: number]
export interface Branch {
  k: string
  name: string
  col: string
  from: YM
  to: YM | null
  type: string
  /** extra commit dots on the branch */
  commits?: YM[]
  roles: [role: string, period: string][]
  desc: string
  /** assigned at runtime by the lane allocator */
  lane?: number
}
export const EXPERIENCE: Branch[] = [
  { k: 'utsavy', name: 'Utsavy', col: '#a371f7', from: [2025, 5], to: [2025, 6], type: 'internship',
    roles: [['Experience Designer, UI/UX', 'Jun – Jul 2025']],
    desc: 'Designed UX workflows and interface templates for an event management platform. Custom designs increased inquiry submissions by 20%. Trained incoming interns on the design system.' },
  { k: 'rote', name: 'Beyond Rote', col: '#f778ba', from: [2026, 0], to: [2026, 3], type: 'internship',
    roles: [['Research & Outreach Lead', 'Jan – Apr 2026']],
    desc: 'Coordinated faculty engagement and research submissions for the Inquiry Series. Fielded 50+ research questions from 120+ students alongside researcher Chris Barry.' },
  { k: '4mq', name: '4MQ.org', col: '#58a6ff', from: [2026, 0], to: null, type: 'full-time · equity', commits: [[2026, 3], [2026, 4]],
    roles: [['Guest Fellow', 'Jan – Apr 2026'], ['Youth Partner', 'Apr 2026 →'], ['Consultant', 'May – Aug 2026']],
    desc: 'First Youth Partner. Own the Antigravity Workflow, the knowledge system powering how 4MQ synthesizes content. Co-authored episodes with Richard on money and behavior. I suggest what we build, then build it.' },
  { k: 'free', name: 'Freelance', col: '#e3b341', from: [2026, 2], to: null, type: 'freelance',
    roles: [['UI & Landing Page Design', 'Mar 2026 →']],
    desc: 'Building landing pages and UI systems for lead conversion. Brand positioning, conversion optimization, maintenance-based pricing.' },
  { k: 'bnb', name: 'Bits&Bytes', col: '#39d353', from: [2026, 3], to: null, type: 'community',
    roles: [['Kolkata Fork Lead', 'Apr 2026 →']],
    desc: 'Leading Bits&Bytes in Kolkata, a teen-led builder community running hackathons and shipping real projects, bringing that energy to Eastern India.' },
]
