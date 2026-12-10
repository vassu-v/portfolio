// Home "Highlights": awards, a publication, a recommendation. Sources: LinkedIn honors/recommendations
// (docs/minimal-redesign/LINKEDIN-FACTS.md) and the old site's Highlights section.
// Rule: no school names or ages, in text or in photos (crop photos that show them).
export interface Highlight {
  k: string
  /** event or issuer, and when */
  meta: string
  title: string
  desc: string
  /** a big figure shown under the text */
  stat?: string
  /** several small figures side by side (value + what it counts) */
  stats?: { v: string; l: string }[]
  img?: { src: string; alt: string }
  href?: string
  /** 2 = spans two grid columns on desktop */
  span?: 1 | 2
  quote?: { text: string; by: string; role: string }
}

export const HIGHLIGHTS: Highlight[] = [
  {
    k: 'india-innovates', meta: 'India Innovates · Mar 2026', title: 'National semi-finalist',
    desc: 'SarkarSathi, an AI co-pilot for municipal accountability. Sole technical lead on a 5-person remote team, built during board exams. Showcased nationally and covered by the press.',
    stat: 'Top 1,000 of 26,000+', span: 2, href: '/projects/sarkarsathi/',
    img: { src: '/media/projects/sarkarsathi/sarkarsathi_cm.webp', alt: 'Officials watching a SarkarSathi demo at India Innovates 2026' },
  },
  {
    k: 'qubit', meta: "Quantum Qubit '25 · Aug 2025", title: '3rd place, E-Bot Genesis',
    desc: 'Our main build broke right before submission. We pivoted in the last minutes to a priority-based delivery routing system, from scratch.',
    img: { src: '/img/highlights/qubit.webp', alt: 'Receiving the 3rd place trophy on stage at Quantum Qubit' },
  },
  {
    k: 'paper', meta: 'Zenodo · Jan 2026', title: 'Published research preprint',
    desc: 'Object commitment as a diagnostic pressure point in grounded planning: where high success rates hide brittle reasoning.',
    href: 'https://zenodo.org/records/18196407',
    img: { src: '/media/projects/planning-research/preprint.webp', alt: 'Title page of the research preprint' },
  },
  {
    k: 'rec', meta: 'Recommendation · Feb 2026', title: '', desc: '', span: 2,
    quote: { text: 'It is rare to encounter a mind as structurally rigorous and mission-driven. He is not just a student of the future; he is one of its primary builders.', by: 'Dr Richard Y Kim', role: 'Founder, 4MQ.org' },
  },
  {
    k: 'ideathon', meta: 'ThinkStartup Youth Ideathon · 2025', title: 'National top 500',
    desc: 'PickedIn, a hiring simulator that lets students try real work instead of spamming résumés. Cleared the top 2,000 and top 500 rounds.',
  },
  {
    k: 'book', meta: 'Amazon Kindle', title: 'Published a book',
    desc: 'Wrote, designed and published 7 Days of Motivation myself. Zero sales. Redesigned it a year later, then it sold. The lesson was finishing.',
    img: { src: '/img/highlights/book.webp', alt: 'Kindle store listing for 7 Days of Motivation by Shoryavardhaan Gupta' },
  },
  {
    k: 'gcloud', meta: 'Google Cloud Arcade · Jan 2024', title: 'Challenge winner',
    desc: 'Hands-on labs across compute, networking and infrastructure. Came with the swag box.',
    img: { src: '/img/highlights/gcloud.webp', alt: 'The Google Cloud Arcade swag box' },
  },
  {
    k: 'cbse', meta: 'CBSE Regional Science Exhibition · Dec 2025', title: 'LiFi mesh, exhibited',
    desc: 'A tabletop proof of concept: solar street lamps passing emergency messages over IR, with routing and a live dashboard.',
    href: '/projects/lifi-network/',
  },
  {
    k: 'bcci', meta: 'Bengal Chamber of Commerce & Industry · 2021', title: 'Silver medal, national quiz',
    desc: 'The earliest one on the list.',
  },
  {
    k: 'followers', meta: 'LinkedIn + Instagram', title: 'People following along',
    desc: 'No algorithm chasing, just building in public. One post passed 15,000 impressions.',
    stats: [{ v: '1,300+', l: 'on LinkedIn' }, { v: '110+', l: 'on Instagram' }],
  },
]
