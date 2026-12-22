// /hire/: what I can be hired for, the work that proves it, and how an engagement runs.
// Facts only: every outcome below is backed by a live site, a repo, a record or press.
// Owner: hire page. The same data feeds llms.txt, /agents/ and agents.json (lib/dossier.ts).

import { CAL_30 } from './site'

export interface HireLink { label: string; url: string }
export interface Case {
  name: string
  /** what it is, in a few words */
  kind: string
  /** the situation before: who had what problem */
  problem: string
  /** what I built, one capability per line */
  built: string[]
  /** the result, in business terms */
  outcome: string
  stack: string[]
  /** first one is the main link: the name points to it too */
  links: HireLink[]
  /** a short tag such as "Open to licensing" */
  note?: string
  /** proof you can see: a still in /public/img/hire/<k>.webp, or a recording of the live thing
      (/public/video/hire/<k>.scroll.mp4 with the still as its poster) */
  media?: { k: string; type: 'photo' | 'clip'; alt: string; domain?: string }
  /** what can be added or changed for a client */
  extras?: { title: string; items: string[] }
  /** the same product in more than one edition */
  versions?: { name: string; tag: string; what: string; link: HireLink }[]
  /** the video wall sits under this case */
  wall?: boolean
}
export interface Service { k: string; title: string; line: string; gets: string[]; cases: Case[] }

export const HIRE_LINE = 'I build AI automations, internal tools and landing pages for startups and small teams.'

/** short proof lines under the intro; each links to an independent page */
export const PROOF: HireLink[] = [
  { label: 'Head of Applied AI at Kalaris Labs', url: 'https://github.com/KalarisLabs/research-agent-skills' },
  { label: 'Youth Partner at 4MQ.org, looking after its tech', url: 'https://4mq.org' },
  { label: 'Top 1,000 of 26,000+ at India Innovates 2026', url: 'https://timesofindia.indiatimes.com/city/delhi/youth-innovators-should-contribute-to-building-delhi-2-0-cm-rekha-gupta/articleshow/129871895.cms' },
]

export const SERVICES: Service[] = [
  {
    k: 'ai', title: 'AI agents and automations',
    line: 'Agents and pipelines that take repetitive work off your team, with guardrails so they act safely.',
    gets: ['A working agent or pipeline wired into your tools', 'Rules for what it may and may not do', 'A dashboard or log so you can see what it did'],
    cases: [
      {
        name: 'SarkarSathi', kind: 'AI co-pilot for city governance',
        problem: 'Citizen complaints in Indian cities pile up as thousands of separate tickets. Officials can’t see which problems are really one problem, and promises made to voters are never tracked against what gets done.',
        built: [
          'Meeting transcripts become a list of promises, each with a deadline, a ward and the person it was made to.',
          'Complaints grouped by meaning: six people reporting the same blocked drain in their own words show up as one critical issue.',
          'A dashboard where every promise gets heavier the longer it’s late, so nothing slips quietly.',
          'A chat and an advisor (Gemini) that answer from the office’s own records and show what they looked up.',
        ],
        outcome: 'Top 1,000 of 26,000+ entries at India Innovates 2026, demoed to the Chief Minister of Delhi and covered by the Times of India. Built as the sole technical lead of a 5-person remote team.',
        stack: ['Python', 'FastAPI', 'Gemini', 'sqlite-vec'],
        media: { k: 'sarkarsathi', type: 'photo', alt: 'Shoryavardhaan at a laptop, demoing SarkarSathi to the Chief Minister of Delhi' },
        links: [{ label: 'Case study', url: '/projects/sarkarsathi/' }, { label: 'Times of India', url: 'https://timesofindia.indiatimes.com/city/delhi/youth-innovators-should-contribute-to-building-delhi-2-0-cm-rekha-gupta/articleshow/129871895.cms' }, { label: 'Source', url: 'https://github.com/vassu-v/india-innovates-CivicNTech' }],
      },
      {
        name: 'SHOAV', kind: 'Security layer for AI browser agents',
        problem: 'AI agents that browse the web can be tricked by what a page hides: an invisible layer over the real button, instructions in hidden text, boxes ticked before the agent arrives. Asking another AI to judge safety is slow and inconsistent.',
        built: [
          'An MCP server that gives any agent a real, visible browser with a guard in the path of every action.',
          'Deterministic rules, no AI in the loop: it checks what is actually under the click, what is visible, and what a form will submit.',
          'Checks pages and clicks for invisible overlays, pre-ticked boxes and hidden text, with fixed rules and known limits.',
          'Works with any CLI-capable agent, with or without its own browser tool.',
        ],
        outcome: 'Passed 27 of 27 checks in a real browser on test pages built to trick it, and stopped a hidden-overlay click in a live agent run. Web tasks can be automated without handing an agent a blind browser.',
        stack: ['Python', 'TypeScript', 'MCP'],
        media: { k: 'shoav', type: 'clip', alt: 'The SHOAV website, scrolled top to bottom', domain: 'shoav.vercel.app' },
        links: [{ label: 'Live site', url: 'https://shoav.vercel.app/' }, { label: 'Case study', url: '/projects/shoav/' }, { label: 'Source', url: 'https://github.com/vassu-v/SHOAV' }],
      },
      {
        name: '4MQ content engine', kind: 'Research-to-content system for a financial-literacy platform',
        problem: '4MQ had years of research and frameworks, and needed a steady flow of content in many formats that stayed true to that research and to the same characters and voice.',
        built: [
          'Ingested 4MQ’s research into a knowledge base the AI works from, so every piece is grounded in their own material.',
          'Multiple AI profiles as subagents, each with its own role and instructions, coordinated in one workflow.',
          'Tools for the AI to research and discover topics people are actually asking about.',
          'Format makers that turn one idea into different outputs, backed by a custom database of characters and recurring elements so they stay consistent.',
        ],
        outcome: 'A semi-automatic pipeline from research to finished drafts on in-demand topics, with the team reviewing instead of starting from a blank page.',
        stack: ['AI agents', 'Knowledge base', 'Custom DB'],
        links: [{ label: '4mq.org', url: 'https://4mq.org' }],
      },
      {
        name: 'Video and Instagram on autopilot', kind: 'AI editing workflow and DM automation', wall: true,
        problem: 'Good video every week, and a reply to every DM, usually takes an editor, a writer and someone on the inbox. Small teams can’t pay for that.',
        built: [
          'An editing workflow that takes raw footage and a brief and produces a finished cut: brand ads, product reels and explainer episodes.',
          'New formats are added as workflows, so the same system keeps producing more.',
          'Ideas, scripts and edits for my own Instagram come out of the same pipeline.',
          'DM automation answers and sorts incoming messages, so brand and collab enquiries don’t get lost.',
        ],
        outcome: 'My own account is the test: about 49,000 views across 9 reels, the best at 22.8K, and 100+ followers in its first month, run by one person.',
        stack: ['AI workflows', 'Video', 'Automation'],
        links: [{ label: 'Top reel, 22.8K views', url: 'https://www.instagram.com/reel/DcOejf3yyaN/' }, { label: '@let_shorya.be', url: 'https://www.instagram.com/let_shorya.be/' }],
      },
    ],
  },
  {
    k: 'tools', title: 'Internal tools and web apps',
    line: 'The tools a team opens every day: recorders, review apps, admin panels, small utilities.',
    gets: ['A tool your team can use from day one', 'Self-hosted where privacy or compliance needs it', 'Handover notes so anyone can run it'],
    cases: [
      {
        name: 'meetbst', kind: 'Self-hosted meeting recorder', note: 'Open to licensing',
        problem: 'Teams that need every meeting recorded either send someone to sit in, or hand their calls and recordings to a third-party bot service they don’t control.',
        built: [
          'Picks up meetings from Gmail, Google Calendar or a webhook, joins each Google Meet on time and records video and audio.',
          'Runs several meetings at once, each in its own isolated process and browser profile, so one failure never touches another.',
          'Hosts on your own server with your own accounts: recordings never leave your infrastructure, which keeps privacy and compliance simple.',
          'Scales to zero when there’s nothing to record; a multi-machine mode (Postgres, leases, machine registry) is built for growth.',
          'A local control panel for sources, sign-in, workers and daemons, plus 17 automated test suites.',
        ],
        outcome: 'Meetings are recorded automatically, several at a time, on infrastructure you own and only pay for when it runs. Available to license as it is, or adapted to how your team works.',
        extras: { title: 'Can be added for your team', items: [
          'Scheduled screenshots of slides and shared screens during the call',
          'Post-processing as soon as a recording ends',
          'Long recordings divided into clear sections',
          'Captions on the finished video',
        ] },
        stack: ['Python', 'Playwright', 'GStreamer', 'SQLite / Postgres'],
        links: [{ label: 'See it on a call', url: CAL_30 }],
      },
      {
        name: 'Frameonate', kind: 'Video review for editors and clients',
        problem: 'Video feedback arrives as “something’s off around 0:12” in an email thread, and every new version means a new link and lost context.',
        built: [
          'Clients open a link, type a 9-character code and review with no account.',
          'Notes, ranges and drawings are pinned to exact milliseconds on the frame.',
          'New versions ship on the same link, so the whole conversation stays in one place.',
        ],
        outcome: 'Feedback lands on the exact frame, so revision rounds take fewer emails and less guesswork.',
        stack: ['TypeScript', 'React', 'Hono', 'Cloudflare Workers'],
        media: { k: 'frameonate', type: 'clip', alt: 'The Frameonate demo: a video with notes pinned to exact frames', domain: 'frameonate.truckcoding.workers.dev' },
        links: [{ label: 'Try the live demo', url: 'https://frameonate.truckcoding.workers.dev/demo' }, { label: 'Case study', url: '/projects/frameonate/' }],
      },
      {
        name: 'PromptDock', kind: 'Prompt library, dictation and prompt enhancer',
        problem: 'People who work in AI chats all day keep retyping, or hunting for, the same prompts across ChatGPT, Claude and their IDE.',
        built: [
          'A searchable prompt library with fill-in-the-blank prompts, and stacking to compile several into one.',
          'Voice dictation that transcribes, cleans up the text and can match what you said to a saved prompt.',
          'An AI enhancer that turns a rough line into a proper prompt.',
          'A dictionary that learns names and spellings from your corrections.',
        ],
        outcome: 'Saved prompts are a few keystrokes away, so a team’s best prompts actually get reused.',
        versions: [
          { name: 'PromptDock Web', tag: 'Closed source', what: 'The full version, above: library, dictation, enhancer and dictionary, with a pill that pops out and floats over other apps.', link: { label: 'Open the app', url: 'https://promptdock-web.vercel.app/' } },
          { name: 'PromptDock', tag: 'Open source', what: 'The prompt library on a hotkey: press it in any app, type two words, and the prompt is pasted in. Everything stays on your computer.', link: { label: 'Get the source', url: 'https://github.com/vassu-v/promptdock-intool' } },
        ],
        stack: ['JavaScript', 'Node', 'Groq', 'Sarvam'],
        media: { k: 'promptdock', type: 'photo', alt: 'PromptDock Web: the prompt library', domain: 'promptdock-web.vercel.app' },
        links: [{ label: 'Open the app', url: 'https://promptdock-web.vercel.app/' }, { label: 'Case study', url: '/projects/promptdock/' }, { label: 'Open-source version', url: 'https://github.com/vassu-v/promptdock-intool' }],
      },
    ],
  },
  {
    k: 'ui', title: 'Landing pages and UI',
    line: 'Pages that explain the product in seconds and point visitors to one action.',
    gets: ['Design and build, responsive on every screen', 'Fast, search-friendly pages', 'One clear call to action'],
    cases: [
      {
        name: 'The it List', kind: 'Event website',
        media: { k: 'itlist', type: 'clip', alt: 'The The it List website, scrolled top to bottom', domain: 'the-it-list.vercel.app' },
        problem: 'An invite-only networking salon in New Delhi needed a site that felt as exclusive as the event, not a generic event listing.',
        built: ['An editorial design with bold type and five “voices” as the hero.', 'Speakers, partners, passes and contact on one flowing page.'],
        outcome: 'A launch page that sells exclusivity before the first guest arrives and sends visitors to one action: get on the list.',
        stack: ['Design', 'Frontend'],
        links: [{ label: 'Open the live site', url: 'https://the-it-list.vercel.app/' }],
      },
      {
        name: 'UNHEARD', kind: 'Product site for a learning kit',
        media: { k: 'unheard', type: 'clip', alt: 'The UNHEARD website, scrolled top to bottom', domain: 'unheardco.vercel.app' },
        problem: 'Selling a ₹1,200 kit for children who learn differently means talking to worried parents without sounding clinical or salesy.',
        built: ['A warm, story-led page that leads with the child, not the product.', '45 free activities that earn trust before the sale.', 'A clear path from the story to the kit.'],
        outcome: 'Turns a sensitive topic into a trustworthy path to buying.',
        stack: ['Design', 'Frontend'],
        links: [{ label: 'Open the live site', url: 'https://unheardco.vercel.app/' }],
      },
      {
        name: 'MyMailGram', kind: 'SaaS landing page',
        media: { k: 'mymailgram', type: 'clip', alt: 'The MyMailGram website, scrolled top to bottom', domain: 'mmgwebel.vercel.app' },
        problem: 'An AI outreach tool has to prove in seconds that its emails don’t read like templates.',
        built: ['A hero that explains the flow, from hashtag search to personal emails.', 'A live demo and an invite-key flow on the page.'],
        outcome: 'Shows the product working within seconds, which is what moves visitors to the demo.',
        stack: ['Design', 'Frontend'],
        links: [{ label: 'Open the live site', url: 'https://mmgwebel.vercel.app/' }],
      },
      {
        name: 'Power Local Media', kind: 'Agency website',
        media: { k: 'powerlocal', type: 'clip', alt: 'The Power Local Media website, scrolled top to bottom', domain: 'bold-direction.vercel.app' },
        problem: 'A media agency’s own site is its first sample of work. If it looks average, so does the agency.',
        built: ['A bold, editorial design with services laid out simply.', 'A single “Get started” action throughout.'],
        outcome: 'Looks premium from the first screen and sends every visitor to one place.',
        stack: ['Design', 'Frontend'],
        links: [{ label: 'Open the live site', url: 'https://bold-direction.vercel.app/' }],
      },
    ],
  },
]

/** the Work tiles on the home page: which cases, the result each one leads with, and its picture.
    Order matters for the grid: wide, narrow, narrow, wide (reels and photo are the wide ones). */
export const HOME_WORK: { name: string; line: string; art: 'reels' | 'calls' | 'formats' | 'photo' }[] = [
  { name: 'Video and Instagram on autopilot', line: 'About 49,000 views across 9 reels, run by one person.', art: 'reels' },
  { name: 'meetbst', line: 'Every call recorded, on your own server.', art: 'calls' },
  { name: '4MQ content engine', line: 'Research in, finished drafts out.', art: 'formats' },
  { name: 'SarkarSathi', line: 'Demoed to the Chief Minister of Delhi.', art: 'photo' },
]
export const caseId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** the video wall: files in /public/video/hire/<k>.{poster.webp,prev.mp4,mp4}; tall = 9:16 */
export interface Video { k: string; title: string; kind: string; tall: boolean }
export const VIDEOS: Video[] = [
  { k: 'odt-pillars', title: 'Only Digital Team', kind: 'Brand ad', tall: true },
  { k: '4mq-brand', title: '4MQ', kind: 'Brand video', tall: false },
  { k: 'vibecase-ep1', title: 'Vibecase, episode 1', kind: 'Explainer', tall: true },
  { k: 'buy4chai-saas', title: 'Buy4Chai', kind: 'SaaS ad', tall: false },
  { k: 'buy4chai-reel', title: 'Buy4Chai', kind: 'Product reel', tall: true },
  { k: 'linkup-reel', title: 'Linkup', kind: 'Product reel', tall: false },
]

export const STEPS: [string, string][] = [
  ['A brief or a call', 'Send four short answers, or talk it through for 30 minutes. I ask what done looks like.'],
  ['Scope and fixed quote', 'A written scope, timeline and price within two days.'],
  ['Build with check-ins', 'You see progress every few days, on a live link.'],
  ['Handover', 'Code, access and notes are yours. Maintenance if you want it.'],
]

export const FAQ: [string, string][] = [
  ['How do you price?', 'A fixed quote once I know the scope. No hourly surprises.'],
  ['How long does it take?', 'The quote comes with a timeline. Landing pages are the quickest; tools and agents are split into milestones.'],
  ['Do you work with agencies?', 'Yes, as a subcontractor under your brand.'],
  ['Who owns the work?', 'You do, once it is paid for: code, designs and accounts.'],
  ['What happens after launch?', 'Fixes for anything I built are on me. Ongoing changes can run on a maintenance plan.'],
]
