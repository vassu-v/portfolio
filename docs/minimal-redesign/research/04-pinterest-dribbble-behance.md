# 04 - Pinterest / Dribbble / Behance references

## Method and honesty note
Claude-in-Chrome was not connected, so this used WebSearch + WebFetch. Limits:
- Pinterest and Behance gallery pages were NOT returned by search and are not publicly fetchable. Zero verified Pinterest/Behance pins. Dribbble came back mostly as collection/tag pages.
- I could not see any images. "Verified" = taken from page text (titles, tags, template descriptions). "Inferred" = my reading of the title/tags/typical pattern; treat as a prompt to look, not a spec.
- Where a platform could not be reached, I used its closest image-first equivalent (Framer/Awwwards/Webflow/Contra/Lovable). Marked per entry.
- Suggested manual follow-up (2 min each): open the Dribbble collections and Pinterest searches listed at the bottom in your own browser.

## References (24)

### Dribbble (specific shots/collections)
1. **Minimalistic developer portfolio** - Dribbble - https://dribbble.com/shots/20741515-Minimalistic-developer-portfolio - A developer-made minimal portfolio (verified: self-made by a dev learning UI/UX). Inferred: single column, big name, short project list, lots of air. Closest peer to the user's profile.
2. **M. Editorial Website Scroll Animation** - Dribbble (Zhenya Rynzhuk) - https://dribbble.com/shots/11117301-M-Editorial-Website-Scroll-Animation - Editorial site with scroll-driven animation (verified title). Inferred: large serif/grotesk type, images sliding/parallaxing on scroll.
3. **M. Editorial Website Homepage Hover Animation** - Dribbble (Synchronized) - https://dribbble.com/shots/7164944-M-Editorial-Website-Homepage-Hover-Animation - Homepage hover states in an editorial layout (verified title). Inferred: list/grid where hover shifts image, scale or crop.
4. **CH2 Architecture - Featured on Behance** - Dribbble (Hrvoje Grubisic) - https://dribbble.com/shots/11156693-CH2-Architecture-Featured-on-Behance - Tags: grid, layout, minimal, typography, whitespace (verified). Swiss-grid architecture site; hairlines, small caps labels likely.
5. **Mark's Studio, Project Page** - Dribbble (Petar Zeman) - https://dribbble.com/shots/11179967-Mark-s-Studio-Project-Page - Case-study page template; useful for the project detail route.
6. **Typography Exploration: Nostra & GT America** - Dribbble (Ana Sakac) - https://dribbble.com/shots/11083219-Typography-Exploration-Nostra-GT-America - Serif + grotesk pairing study (verified). Directly relevant: expressive serif display with neutral sans for UI text.
7. **Motion exercise N005** - Dribbble (Bastien Allard) - https://dribbble.com/shots/11076431-Motion-exercise-N-005 - Pure motion study; mine for easing and text-reveal timing.
8. **Homepage Motion Animatic** - Dribbble (ueno.) - https://dribbble.com/shots/7174335-Homepage-Motion-Animatic - Full homepage motion sequence from a major studio; shows choreographed load-in.
9. **Essence About Page** - Dribbble (ueno.) - https://dribbble.com/shots/7174323-Essence-About-Page - About-page layout from the same studio; reference for a confident bio section.
10. **Book Reviews Website Interactions** - Dribbble (tubik) - https://dribbble.com/shots/7288442-Book-Reviews-Website-Interactions - Reading-centric site interactions; relevant to the essays/blog side.
11. **404 Page My Folio '19** - Dribbble (Zhenya Rynzhuk) - https://dribbble.com/shots/7273832-404-Page-My-Folio-19 - Personality-driven 404; an easy "bold motion" win.
12. **Mask hover effect** (LukeUI "Major Project - Interactive" collection) - Dribbble - https://dribbble.com/LukeUI/collections/2059723-Major-Project-Interactive - Mask-reveal hover (verified from search text). Image revealed through a shaped mask on hover.
13. **Developer Portfolio Rebound** - Dribbble (Sofia Pukovetska) - https://dribbble.com/sofia_pukovetska - Tags: black, clean, grid, minimalistic, typography (verified).
14. **shiftfolio - minimal dark portfolio** - Dribbble (Achuth Hadnoor) - https://www.dribbble.com/achuth_hadnoor - Tags: black, clean, dark, Framer (verified). Dark minimal template.
15. **Landing Page - Philip Young** - Dribbble (Gustavo Barca collection "Portfolio") - https://dribbble.com/gustavobarca/collections/7680889-Portfolio - Tags: grid, minimal, monospace, serif (verified). Mono + serif pairing, closest to the monospace-editorial direction.
16. **Minimal portfolio ideas 2024** collection - Dribbble (Jonathan Simmons) - https://dribbble.com/jonathanpsimmons/collections - 27 shots / 23 designers (verified); good one-stop board to skim.

### Image-first stand-ins (Pinterest/Behance unreachable)
17. **Konstrukt** - Framer - https://www.framer.com/marketplace/templates/konstrukt/ - "Contemporary Swiss inspired layout system", large-scale type, light/dark, hover interactions (verified text).
18. **SwissBrut** - Framer - https://www.framer.com/marketplace/templates/swissbrut/ - Free brutalist one-pager: raw grid, bold wordmark hero, scroll effects, 3D transforms (verified text).
19. **Mara Lindqvist** - Framer - https://www.framer.com/marketplace/templates/mara-lindqvist/ - Pure black on white, no color/gradients/shadows; gallery rhythm alternates full-width landscape, centered portrait, staggered pair (verified).
20. **Brutalist Web Studio Portfolio Slider** - Swiper Studio - https://studio.swiperjs.com/templates/brutalist-web - Space Grotesk 700 + IBM Plex Mono labels, thick borders, one loud accent, dense info (verified).
21. **Terminal developer portfolio template** - Lovable - https://lovable.dev/en/templates/websites/portfolio/terminal-developer-portfolio-website-template - Mono type, neon green accent, code-comment decoration (verified). Cliche risk: watch it.
22. **Serif editorial designer portfolio** - Lovable - https://lovable.dev/templates/portfolio-resume/designer-portfolio/serif-editorial-designer-portfolio - Instrument Serif body + Space Mono nav (verified). Note: the live site already uses Instrument Serif + JetBrains Mono.
23. **Project list hover patterns** - Awwwards - https://www.awwwards.com/inspiration/project-list-samuel-scalzo-portfolio-3 (also .../projects-list-ghanendra-sahu-portfolio, .../project-hover-henri-heymans-25) - Title-list rows with hover preview; pattern details below.
24. **Project Hover List / ProjectPeek** - Framer - https://www.framer.com/marketplace/components/project-hover-list/ and https://www.framer.com/community/marketplace/components/projectpeek/ - Cursor-following preview image, spring-smoothed, optional velocity skew; or full-page fill on hover (verified from search text).

## Directions

### A. Swiss grid editorial (refs 4, 17, 18, 19, 5)
Rationale: visible grid, hairline rules, small mono/caps labels, one huge name. Reads as crafted without decoration, and motion can be about the grid itself (rows sliding, rules drawing in).
Palette: bg #F4F4F1, ink #111111, rule #D9D9D4, accent #FF4B1F.
Type: Neue-Haas-style grotesk (Inter Tight / Geist) display tight tracking; JetBrains Mono for labels.
Motion: rule lines draw in, rows stagger up on load, section numbers tick.

### B. Oversized serif editorial (refs 2, 3, 6, 10, 22)
Rationale: best fit for a builder who writes. Giant Instrument Serif italic hero, essays treated as first-class, text-led. Already matches the repo's type system.
Palette: bg #F2EFE8, ink #16150F, muted #8A867A, accent #B4411F.
Type: Instrument Serif (display, italic 300), Inter / Geist body, JetBrains Mono micro-labels.
Motion: per-line mask text reveals, scroll-linked word brightening, hover underline wipes.

### C. Monospace terminal-minimal (refs 15, 20, 21, 13)
Rationale: dev identity without the neon-green cliche; keep it quiet with one accent and real grid alignment. Ties to the existing /terminal CLI mode.
Palette: bg #0E0E0C, text #E8E6DF, dim #6F6D66, accent #E8A33D (amber, not green).
Type: JetBrains Mono / Berkeley Mono everywhere, one serif moment for the name.
Motion: typed/scrambled text, blinking caret, command-style nav, row-hover inversion.

### D. Hover-list index (refs 12, 23, 24, 3, 16)
Rationale: the strongest "bold interaction" per pixel in an otherwise minimal page: projects as a typographic list, the image appears only on hover. Pairs with any other direction.
Palette: inherit from A/B/C.
Type: row titles at 6-10vw, meta (year, role, stack) in mono.
Motion: cursor-following preview with spring and slight velocity skew; mask reveal; siblings dim to 30% on hover.

### E. Warm paper / print (refs 6, 10, 19, 22)
Rationale: tactile, essay-friendly, calm; contrast with typical dark dev sites. Risk: can feel soft unless motion is sharp.
Palette: bg #EFE8DA, ink #2A241C, rule #CFC5B0, accent #C2410C.
Type: serif display + serif body for essays, mono for dates.
Motion: paper-grain overlay (static), page-turn style route transitions, marginalia notes appearing in the gutter.

### F. Dark lab / technical (refs 13, 14, 8, 7)
Rationale: dark, precise, "instrument panel" feel; strong for showing builds. Most crowded space, so differentiate with typography.
Palette: bg #0B0C0E, panel #14161A, line #23262C, text #E6E8EB, accent #7C9CFF.
Type: Geist / Inter Tight + Geist Mono, small caps coordinates and status chips.
Motion: choreographed load sequence (ref 8), count-up stats, subtle cursor spotlight.

## Ranking for a dev who writes
1. **B (oversized serif editorial) + D (hover-list index)**: writing gets equal weight to code, matches the existing type system, and the hover list supplies the bold interaction.
2. **A (Swiss grid)** as the structural layer under B (grid, hairlines, mono labels).
3. **C (monospace)** as a seasoning (labels, CLI link), not the base.
E and F are viable but E risks softness and F is the most generic.

## Manual follow-up searches (not reachable by me)
- Pinterest: "minimal developer portfolio website", "swiss style web design portfolio", "editorial portfolio website serif".
- Behance: "developer portfolio website", "editorial web design portfolio", "brutalist portfolio".
- Dribbble tags: /tags/minimal_portfolio, /tags/editorial_web, /tags/portfolio_hover.
