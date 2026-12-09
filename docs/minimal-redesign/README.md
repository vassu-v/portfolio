# Minimal redesign: references + direction

> **Status (2026-12-08): research and ideation phase, nothing is decided.** Workflow:
> 1. Collect references (keep adding) → [REFERENCES.md](REFERENCES.md)
> 2. Tear each one down into elements + interactions → [teardowns/](teardowns/)
> 3. Pool everything in one menu → [CATALOGUE.md](CATALOGUE.md)
> 4. Ideate from what you mark ✓
> 5. Then build.
>
> **Latest: [v4/index.html](v4/index.html)**: built from your 14 picked components (board export #2), held together by a 1-bit dither language. Earlier rounds: [v3](v3/index.html) (3 concepts), v2 (rejected as a misbah copy).
> Taste board: [board/index.html](board/index.html). Ideas: [IDEAS.md](IDEAS.md).
>
> The "direction" and `concept/` below are an **early sketch** from before this workflow was agreed. Treat them as one
> option to react to, not a plan.

Researched 2026-12-08 by four parallel research passes. Raw notes:

| File | What's in it |
|---|---|
| [research/01-dev-portfolios.md](research/01-dev-portfolios.md) | 14 personal dev portfolios (Rauno, Paco, Emil, Snellenberg, Jhey, Brittany Chiang…), ranked patterns + anti-patterns |
| [research/02-galleries-directories.md](research/02-galleries-directories.md) | Awwwards / siteinspire / Minimal Gallery / Httpster / Codrops: 20 sites, 10 effect demos, Dec 2026 trends |
| [research/03-companies-toolkits.md](research/03-companies-toolkits.md) | Linear, Vercel, Raycast, Teenage Engineering, basement…; 13 toolkits (Motion, GSAP, Lenis, React Bits…); 6 font pairings |
| [research/04-pinterest-dribbble-behance.md](research/04-pinterest-dribbble-behance.md) | 24 Dribbble/Framer refs grouped into 6 visual directions |

**Caveats.** The research tools read page text, not pixels. Visual and motion notes are marked
"verify in browser" where they come from memory. Pinterest only shows a login wall to logged-out
visitors, so there are no Pinterest pins here. Sign in to Pinterest in the browser pane if you
want a pin pass.

---

## The direction: "The Index"

A Swiss grid (direction A) with a hover-list project index (D) and a little terminal seasoning
(C). v1 used the old Instrument Serif italic + copper look, and you rejected it as generic, so v2
drops serif italics and warm cream/copper entirely.

### Styles (v2, switch live with the "Style" button or ⌘K)
| Style | Palette | Display | Text / mono | Feel |
|---|---|---|---|---|
| **Signal** (default) | `#F3F3F1` paper, `#0B0B0C` ink, `#2B3BFF` electric blue | Archivo at 62% width, weight 850, caps | Archivo / IBM Plex Mono | Swiss poster, spec sheet |
| **Night** | `#090909`, `#F1F1EF`, `#FF3B2F` signal red | Switzer 600, tight tracking | Switzer / Fragment Mono | Lab instrument, Linear-dark |
| **Hi-vis** | `#FF5B1F` orange, `#111` ink, white accent | Cabinet Grotesk 800 | Switzer / Fragment Mono | Teenage Engineering, loud |

All are free: Archivo, IBM Plex Mono and Fragment Mono come from Google Fonts; Switzer and Cabinet Grotesk come from Fontshare.
The name is sized by JS to fill the column exactly in whichever face is active.

**One sentence:** a quiet, typographic page where every list is alive under the cursor.

### Principles (what the references agree on)
1. **Restraint everywhere, craft in a few places.** Pick one signature interaction per
   section, never two.
2. **One easing curve for the whole site:** `cubic-bezier(.22,1,.36,1)` (expo-out), plus one
   spring for presses.
3. **Lists, not cards.** Projects, roles and essays are numbered rows. Hover dims the other rows,
   and projects reveal a cursor-following preview.
4. **Mono metadata, loud display.** Labels, dates and counters are set in mono; names and headings in the display face; essays in the text face.
5. **Proof that a person is here:** a live Kolkata clock, a "currently" status and a build stamp
   in the footer.
6. **A nod to the CLI.** A `⌘K` / `/` command palette replaces the nav and links to the
   existing terminal.

### Anti-patterns we avoid
- The same fade-up on every element.
- A "Hi, I'm X 👋" hero with a grid of stack badges.
- Preloaders and heavy 3D on the main path. The room can live on as an easter egg.
- Several competing ambient effects. There's one grain layer and nothing else.

### Signature moments (mapped to the references)
| Section | Moment | Borrowed from |
|---|---|---|
| Hero | Name rises letter by letter out of a blur; letters lift under the cursor; live clock and status chip | Jakub Krehel (blur-rise), Siman Li (clock, cursor `_`) |
| Nav | Fixed index rail with a scroll-spy progress line; `⌘K` palette | Brittany Chiang, Linear/Raycast |
| Work | Huge numbered rows, sibling dimming, image preview that follows the cursor with a clip reveal; a row opens into its case-study summary | Dennis Snellenberg, Paco |
| Roles | Compact spec-table rows with a hairline sweep on hover | Vercel/Linear spec tables |
| Writing | Serif titles that slide and grow an arrow; category in mono | Rauno, editorial Dribbble refs |
| Wins | Numbers count up once on reveal | Teenage Engineering spec sheets |
| Contact | Giant "Let's build" plus a magnetic copy-email button with a "copied" state | Snellenberg (magnetic), Rauno (copy) |
| Global | Style switch with a circular view-transition wipe; grain; a small cursor that grows over links; respects reduced motion | Emil Kowalski, basement |

### Production stack (when we build it for real)
React + Vite + Framer Motion (already in the repo) for every animation, with Lenis for smooth
scroll. GSAP SplitText is optional, only for the hero. The concept page below is plain
HTML/CSS/JS so it can be judged without touching the app.

**Concept:** [concept/index.html](concept/index.html). Open it directly in a browser, or with `npm run dev`
at `http://localhost:5173/docs/minimal-redesign/concept/index.html`.

**Every reference site in one list:** [REFERENCES.md](REFERENCES.md).
