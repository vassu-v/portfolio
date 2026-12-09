# sparshsharma.lol: teardown

**Who:** Sparsh Sharma, a software developer and CSE student from Bengaluru who **co-leads bits&bytes Bengaluru**,
the sister chapter of the Kolkata fork you lead. It's the most direct peer comparison you'll get.
**Checked:** live in a browser at 1280×800 on 2026-12-08. The page is about 8,500px tall.
**Stack seen:** one `<canvas>` (the hero shape), with DM Sans, Instrument Serif and a mono. There's no smooth-scroll class.

## Overall
A pure black page with warm cream text (`#F2EADE`) and a **peach/salmon accent**. It's editorial: big sans headings
with **one word swapped into serif italic** ("Behind *the work.*", "In *practice.*", "Field *notes.*").
It's wide, using the full container, with a hairline border between sections.

## Elements, top to bottom
| # | Element | What it is | Notes |
|---|---|---|---|
| 1 | Nav | Logo mark and name on the left. Work · About · Experience · Journal in the center. A **light/dark switch**, an **ES language toggle** (Spanish) and a "Let's talk" pill on the right | The bilingual toggle is a rare, memorable detail |
| 2 | Hero | A tiny mono label "SOFTWARE DEVELOPER". The name sits on two lines in Instrument Serif: "Sparsh" upright and *"Sharma."* in peach italic | Huge type, left aligned |
| 3 | Hero object | A **wireframe 3D surface** (a twisted torus/Möbius-like mesh drawn in peach lines) on canvas, slowly morphing, sitting over a **perspective grid floor** that recedes to the horizon | Retro-synth grid with a generative-math object, cheap to render as lines |
| 4 | Hero footer | "BENGALURU, INDIA" on the left and "RÉSUMÉ ↗" on the right, in mono caps on a hairline | Meta as a frame |
| 5 | Section title | "Selected work" in large DM Sans | |
| 6 | Project rows | Big screenshot on the left. On the right: a mono category ("AI CHAT / WEB + ANDROID"), the name, then **the project framed as a question in serif italic** ("Which model should answer this prompt?") | **The question framing is the strongest idea on the page** |
| 7 | Inline demo data | Under Manshverse, a mini table: "Compare a queue and a stack → GPT OSS 120B", "Compare two dashboard layouts → Qwen 27B" | It shows what the product *does* without a video |
| 8 | Tech line + links | Mono caps "REACT · REACT NATIVE · EXPO · GROQ", then underlined links: Case study · Live site · Android APK · Source | Honesty labels such as "Early preview · Use synthetic chat data" |
| 9 | Collapsible groups | "Software & community" and "Client work" as **+/− accordions** with a 2-column card grid inside | Keeps the long page scannable |
| 10 | About | A photo from a bits&bytes build session with a mono caption. "Behind *the work.*". A short bio, then a definition list: Building now / Community / Education | |
| 11 | Experience | "In *practice.*". Date in mono on the left, role in big sans with a peach-italic subtitle ("Team lead"), a description on the right and a "Read the case study ↗" link | Timeline as a 3-column table |
| 12 | Journal | "Field *notes.*". Date, title, a mono tag ("STUDY NOTE") and a summary. "Visit the journal" link | |

## Interactions
- The hero shape animates on its own: a continuous morph and rotation of a parametric surface.
- Light/dark toggle, plus a language switch (EN ⇄ ES).
- Accordion sections (+ to −).
- Standard underlined links. There's very little hover theatre and no custom cursor.

## What makes it work
**One** spectacular hero moment (math wireframe over a horizon grid), then calm, well-written editorial rows.
Writing quality ("framed as a question") does the heavy lifting.

## Note on taste
This site uses **Instrument Serif italic on a warm dark background**, close to the palette you just called slop
in my concept. The difference is how it's used: the serif appears as *one swapped word* inside sans headings,
and the accent is peach, not copper/gold. It's worth deciding whether the problem was the fonts themselves or how I used them.

## Steal candidates
- Frame each project as **the question it answers**.
- A sans heading with one serif-italic word.
- A math or line-art hero object on a horizon grid. For you, something tied to your own work, e.g. a LiFi light-mesh
  of nodes relaying a pulse.
- Small inline "what it does" demo data under a project.
- Honesty labels on prototypes ("Prototype · Simulated data").
- A language toggle (EN ⇄ HI or EN ⇄ BN) would be a strong local twist for you.
