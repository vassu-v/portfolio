# 02 - Galleries and directories: minimal portfolios with bold motion

Research date: 2026-12-08.

**Verification caveat.** WebFetch returns text extraction only, with no CSS and no rendered motion. "Verified live" below means the URL answered and was listed in a directory within the last weeks. Layout and interaction notes are tagged:
- **[HTML]** means read from the fetched page text or markup.
- **[listing]** means taken from the directory entry or title only. These need a manual visit in a real browser before you copy anything.

Palette and font are almost never recoverable by text fetch. They are marked "check in browser" rather than invented.

## 1. Sources

| Directory | URL | Best for | How to filter for minimal portfolios |
|---|---|---|---|
| Awwwards | https://www.awwwards.com/websites/portfolio/ | Award-grade motion, developer-built portfolios | Tag = Minimal + Portfolio. Award = Developer or Honorable Mention. Technology = GSAP, React or Three.js. The Developer Award badge marks sites with real engineering. Sort by date. |
| Minimal Gallery | https://minimal.gallery | Quiet, typographic personal sites, updated almost daily | Types: Portfolio (1003), Personal (832), One page (125). Platforms: Framer, Astro. |
| siteinspire | https://www.siteinspire.com/websites | Curated, high-taste layouts; strong on typography and grid | Styles: Minimal (862), Portfolio (1449), Typographic (2108), Grid Layout, Unusual Layout. |
| Httpster | https://httpster.net | Large archive (3k+ pages), unusual navigation | Styles: Minimal (847), Interactive (263), Unusual Navigation (215), Scrolling Behaviour (611), Monotone, Dark. Types: Design & Illustration, Showcase. |
| Godly -> Recent | https://godly.website redirects (301) to http://recent.design | Design feed, now with Websites, Motion and Launch Videos sections | Websites section, then Web / Motion filters. Godly itself no longer serves content. |
| One Page Love | https://www.onepagelove.com/gallery/portfolio | Single-scroll pages, which matches this site's format | Portfolio and resume categories. The fetch returned HTTP 525 on this run, so the filter is unverified. |
| Codrops | https://tympanus.net/codrops/demos/ | Reusable effect code (GSAP, Lenis, WebGL) | Browse by recency. The demo list is text, cursor, transitions and scroll. |
| Land-book | https://land-book.com | Landing and portfolio layouts | Not fetched this run. Filter by Portfolio. |
| Lapa Ninja, Bestfolios, Hoverstat.es, CSS Design Awards, Refero, Curated | lapa.ninja, bestfolios.com, hoverstat.es, cssdesignawards.com, refero.design, curated.design | Not usable this run | Bestfolios returned an empty body. The others were not fetched. Treat them as unverified. |
| Framer Marketplace / Webflow showcase | framer.com/marketplace, webflow.com/made-in-webflow | Template-level trends | Not fetched. Minimal Gallery's Platforms filter (Framer 130, Webflow 20) gives the same signal. |

## 2. Standout sites

All were listed in a directory in Dec 2026 and answered when fetched. Source abbreviations: AW = Awwwards portfolio listing, MG = minimal.gallery, SI = siteinspire Minimal.

| # | Name / URL | Source | Layout | Palette / type | Signature interaction | Steal |
|---|---|---|---|---|---|---|
| 1 | Baptiste Bouault, https://baptistebouault.com/en/ | AW #1 | [HTML] Top nav of 4 anchors. Hero, then 4 numbered "Layer" sections, each an illustration with a caption. A "proof" section, 5 case studies, a short background list, a contact footer. | Check in browser | A visible **"Turn off animation" toggle** at the top. A **Copy-email button** that flips to "Copied". | A motion off-switch is a bold, accessible signal. Add a "reduce motion" toggle and a copy-email chip. |
| 2 | Dominik Kostolnik, https://www.dkton.at/ | AW | [HTML] Single page with anchor nav. Bracketed section labels such as `[ über mich ]`. A stacked project list with credits rows. FAQ. | Check in browser | **Sound on click**: "Enter the experience" and "Click, with sound". Per-project audio clips. | Bracketed `[ label ]` headings plus one optional-sound moment. |
| 3 | Quang Studio, https://quang.studio | AW | [HTML] Nav, big all-caps hero and bio. A skills grid of GIF/image pairs, numbered project cards (03, 04, 05) with "View all work". A STEP 1/2/3 timeline. | All-caps headings. Check in browser. | A live status line ("Until 11AM Quang is working"). Duplicated labels suggest a slide-up hover. | The live "working until / local time" status line is cheap and personal. |
| 4 | Aitor Murillo, https://aitormurillo.com/ | MG | [HTML] Name plus a "+ Menu" overlay toggle. A one-line intro. A numbered archive list (2026 down to 2020) with thumb, year, title, credits and tags. | Check in browser | Overlay menu. EN/ES/CA switch. The list is the whole homepage. | A project index as a plain typographic list, newest first. |
| 5 | Siman Li, https://www.siman.li | AW | [HTML] Name plus Work/Art/About anchors. An "Open to opportunities" tag. Section I web and front-end card grid, Section II media art. A long about with exhibitions and press. Roman-numeral sections. | Check in browser | The hero ends in a blinking-cursor underscore `Creative Technologist_`. A live "I've been Siman for N days" counter and a NY clock. Views toggled by "tidy up" and "Index/Images". | The days-alive counter and an Index/Images view toggle. |
| 6 | Martin Foucaut, https://www.martinfoucaut.com/ | SI | [HTML] Name and title, a "Local time" clock, a filter bar (All / Motion / Graphic / Web). A bio, a contacts block, client lists. Each project is a six-image grid plus metadata. | Check in browser | Looping GIF/clip previews instead of static thumbs. Category filter. Live clock. | Show each project as a short loop, not a still. |
| 7 | Jan Decker, https://www.deckerj.com | AW | [HTML] Anchor nav (Process, Growth, AI, Work, Play, Contact). Hero with portrait. Stacked titled sections. Mock UI panels showing the work: phone screen, PR view, code snippet, rollout bar. | Check in browser | Copy reads "Scroll to tidy up, drag to make a mess, click anything for a surprise" with an "Auto layout" label. A **press-and-hold "Hold to ship"** control. Double-tap saves. A locked project card with "Unlock". | Highest value for this brief. Scroll-tidy and drag-to-mess, and a hold-to-ship button that reads as a joke about shipping code. |
| 8 | Pradyumna Vishwanath, https://www.pradyumna-design.com/ | AW | [HTML] Next.js. Name and title, then project thumbnails. A list of plain `.txt` and `.png` filenames reads as a file-browser motif. | Check in browser | Scroll-still and prototype-preview stills suggest scroll or hover previews. [listing] | A desktop-folder motif for the project index. |
| 9 | Sujan Khadgi "One Shot", https://www.sujankhadgi.com/ | AW | [listing] A playable portfolio. | Check in browser | A small game stands in for the portfolio. | Only borrow if you want a game. Heavy for a minimal site. |
| 10 | Mohit Sharma, https://mohitsharma.net | AW | [listing] Developer portfolio. | Check in browser | Not inspected. | Manual visit needed. |
| 11 | Ashish Tewari, https://ashishtewari.in/ | AW | [listing] Indian dev portfolio, built by Devansh Prakash. | Check in browser | Not inspected. | Comparable audience. Worth a manual look. |
| 12 | Xavi Nogueres, https://xavinogueres.com | AW | [listing] | Check in browser | Not inspected. | Manual visit needed. |
| 13 | Michael de Jong, https://dejongm.com/ | AW | [listing] | Check in browser | Not inspected. | Manual visit needed. |
| 14 | Frederic Lord, https://fredericlord.com/ | SI | [listing] | Check in browser | Not inspected. | Manual visit needed. |
| 15 | Type Darkroom, https://typedarkroom.com/ | SI | [listing] Typographic. | Check in browser | Not inspected. | Type-led minimal reference. |
| 16 | Gianluca Boccia, https://www.gianlucaboccia.me/ | MG | [listing] Personal portfolio posted Dec 2026. | Check in browser | Not inspected. | Current-month reference. |
| 17 | Marek Sevcik, https://www.mareksevcik.com/ | MG | [listing] Personal, posted Nov 2026. | Check in browser | Not inspected. | Manual visit needed. |
| 18 | Leslie World, https://leslie.world/ | MG | [listing] Personal, posted Dec 2026. | Check in browser | Not inspected. | Manual visit needed. |
| 19 | Beau Kelsey, https://beaukelsey.com/ | AW | [listing] | Check in browser | Not inspected. | Manual visit needed. |
| 20 | Stripe Press, https://stripe.press/ | SI | [listing] Editorial book showcase. | Check in browser | Not inspected. | Reference for editorial pacing, not a portfolio. |

Only #1 to #8 were read at text level. #9 to #20 are live and directory-listed but not inspected. I did not describe their motion, to avoid invention. A 20-minute browser pass over #7, #5, #1, #2 and #6 would pay off most.

## 3. Codrops demos worth reusing

Source: https://tympanus.net/codrops/demos/ (recent list). The descriptions come from the listing text. Only #1 was fetched for detail.

| # | Title | URL | Effect | Fit for a minimal site |
|---|---|---|---|---|
| 1 | Choreographing Kinetic Typography on Scroll with GSAP ("Do Not Scroll") | https://tympanus.net/Demos/DoNotScroll/ | Coloured letter trails follow the scroll and a grid reacts. Built with GSAP and Lenis. | Good, if used once on the hero name. |
| 2 | Typography That Leaves a Trace: Scroll-Driven Ghost Trails | https://tympanus.net/Demos/ADrift/ | Scroll-triggered text with trailing ghost copies and distortion. | Good. Monochrome ghosts look minimal. |
| 3 | Animating with Agents: Kinetic Type Site with GSAP | https://tympanus.net/Demos/MuseumOfMotion/ | Next.js site with animated type and page transitions. | Reference for page transitions. |
| 4 | Parallel Page Transitions with GSAP and React Router | https://amber.isma.uy/ | Outgoing and incoming pages animate in parallel. | Good. This site already has a pushState router. |
| 5 | Custom-Shaped Cursor Trail with Three.js and TSL | https://tympanus.net/Demos/CustomShapedCursorTrail/ | A trail in a custom shape that follows the cursor. | Heavy. Use only if the site accepts WebGL. |
| 6 | Mouse-Following Square Lens (Three.js and GLSL) | https://tympanus.net/Tutorials/PointerSquareLensDistortion | A square lens with RGB-shift distortion under the pointer. | Strong on project images, but WebGL. |
| 7 | Infinite Scroll with GSAP and Lenis | https://tympanus.net/Tutorials/InfiniteScrollParallax/ | Seamless looping scroll with parallax. The page text did not confirm this. | Fits a looping project strip. |
| 8 | Gravity-Based Mouse Trail (Made With GSAP) | https://madewithgsap.com/codrops | Trail items fall under gravity. | Playful. One-off only. |
| 9 | Persistent Page Transitions with WebGPU | https://page-transitions-with-webgpu-vanilla-js.crnacura.workers.dev/ | Transitions that persist across navigation. | WebGPU support is still uneven. |
| 10 | Atelier UI: WebGL and DOM in a React UI library | https://tympanus.net/Demos/AtelierUI/ | Page transitions that mix WebGL and DOM. | Overkill unless WebGL is already in use. |

The stack in #1, #2 and #7 is GSAP plus Lenis, which the brief allows. Framer Motion can reproduce #2 and #4.

## 4. Trends, Dec 2026

The first two bullets are from fetched pages, and the rest are from search-result summaries of vendor blogs, which are opinion rather than data.

- **Minimal is large.** siteinspire has 862 Minimal entries. Httpster has 847. Minimal Gallery lists 1003 portfolios and 832 personal sites.
- **Platform.** Minimal Gallery counts Framer at 130 entries and Webflow at 20. Framer is the common builder, so a hand-coded React site stands out.
- **Interactivity as personality.** Decker's "scroll to tidy, drag to mess" and "Hold to ship", and Siman Li's days-alive counter, all use small interactions that say something about the person. The blogs say the same: one playful moment, not a full redesign, and heavy use reads as cosplay.
- **Utility affordances.** Reduce-motion toggle (Bouault), copy-email button, live local-time clock (Foucaut, Siman Li, Quang), "open to work" or "working until" status.
- **Type.** Oversized type as the main visual. Serif headings with monospace for metadata, dates and buttons. Bracketed `[ labels ]` (Kostolnik). The site's current JetBrains Mono plus Instrument Serif pairing matches this.
- **Grid and layout.** Editorial and print-like. Wide margins, numbered sections (Roman or 01/02), plain indexed project lists (Murillo) instead of card grids.
- **Texture.** CSS noise and grain overlays to counter polished, AI-generated sameness. ASCII art and wireframe-style details.
- **Motion.** Scroll-driven kinetic type with trails (Codrops), parallel page transitions, looping short clips in place of stills. Lenis smooth scroll is assumed.
- **Cursor.** Trails and lenses are everywhere in the Codrops feed. The blogs favour one subtle effect.
- **Sound.** Rare and opt-in only ("Click, with sound").
- **Dark/light.** Not established by what I could read. Httpster counts 259 Dark and 673 Light, so light still outnumbers dark about 2.6 to 1.

## Sources
- https://www.awwwards.com/websites/portfolio/
- https://minimal.gallery
- https://www.siteinspire.com/websites
- https://httpster.net
- http://recent.design
- https://tympanus.net/codrops/demos/
- https://webflow.com/blog/web-design-trends-2026
- https://fireart.studio/blog/the-best-web-design-trends/
- https://bubble.io/blog/web-design-trends/
