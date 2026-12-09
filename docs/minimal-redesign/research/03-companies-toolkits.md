# 03 — Company references + toolkits

Verification note: WebFetch returns text only (no rendering), so visual/interaction claims in Job A come from prior knowledge of the sites, NOT live inspection. Confirmed live: GSAP is "100% free for all users" (Webflow-funded, gsap.com/pricing); React Bits is source-copy ("install as source you own", categories: Text Animations, Animations, Components, Backgrounds, Micro Interactions); basement.studio is text-heavy (hero, 4 case studies, services, long client run). Re-check in a real browser before copying anything.

## JOB A — Reference sites

1. **linear.app** — Premium via near-monochrome dark UI, tight type, one accent, perfect spacing. Details: subtle gradient/glow that follows content; product screenshots animate in on scroll with slight blur-to-sharp; keyboard-shortcut hints as tiny kbd chips. Borrow: kbd-chip hints (press `/` or `g p`) for nav; blur-in reveal.
2. **vercel.com** — Geist type, hairline 1px borders, grid-line backgrounds. Details: dotted/grid backdrops with a cursor-lit spot; command-menu feel; sharp black/white with tiny status dots. Borrow: hairline-bordered cards + grid lines; Geist Sans/Mono is free.
3. **raycast.com** — Dark, glossy, red accent; Details: keyboard keycaps that physically press and light up; hero glow beams; command-palette demo that is actually interactive. Borrow: a real Cmd-K palette for navigating projects.
4. **resend.com** — Black canvas, huge serif-ish/display headline, restrained colour. Details: code samples as hero art; cursor-following soft light on cards; very slow ambient gradients. Borrow: code-as-visual for projects; spotlight-on-hover cards.
5. **cursor.com** — Calm off-white/near-black, product video as hero, almost no decoration. Details: autoplaying product loops in bordered frames; plain text-link nav. Borrow: restraint — one looping demo per project, no extra chrome.
6. **teenage.engineering** — Utilitarian grid, product photography on flat colour, tiny mono labels. Details: spec-sheet typography, numbered items, orange accent used sparingly. Borrow: spec-table style for project metadata (stack, year, role).
7. **basement.studio** — Brutalist-leaning, bold mono/grotesk, heavy WebGL/3D in places; text list structure (confirmed). Details: big wordmark, clients as one dense run, playful cursor/3D moments. Borrow: dense client/tech run as a typographic block.
8. **lusion.co** — Maximal WebGL but with minimal UI chrome. Details: physics-y 3D scene reacting to cursor; smooth page transitions with loader. Borrow (cheap version): one interactive hero object, nothing else fancy.
9. **locomotive.ca** — Lenis' origin; huge type, scroll-linked horizontal motion. Details: eased smooth scroll, text lines masked-reveal upward, image parallax. Borrow: masked line reveals (SplitText) + Lenis.
10. **darkroom.engineering** — Makes Lenis/Hamo. Details: very clean B/W layout, WebGL image distortions on hover, tiny mono UI. Borrow: hover image distortion (OGL/shader) on project thumbs, sparingly.
11. **family.co** — Soft, tactile, spring-animated. Details: Rauno-adjacent spring physics, morphing panels, haptic-feeling drawers/modals. Borrow: spring layout animations via Framer `layout` + `layoutId` for card-to-detail.
12. **arc.net / thebrowser.company** — Warm gradients, friendly serif display + sans. Details: playful hand-drawn marks, personality in copy. Borrow: one human touch (a hand-drawn underline, a signature) against a minimal base.
13. **posthog.com** — Personality over polish: illustrated hedgehog, windowed OS-style UI. Details: draggable windows, easter eggs. Borrow: one easter egg (you already have terminal/curl; promote it).
14. **mymind.com** — Quiet, editorial, generous whitespace, cards that feel like objects. Details: soft shadows, gentle hover lift, serif accents. Borrow: card hover lift + shadow only, no colour change.
15. **rauno.me / Vercel design-eng work** — Gold standard for details. Details: custom cursor states, scroll-linked text, careful easing, tiny interactive widgets in essays. Borrow: inline interactive demos in blog posts; consistent easing token.
16. **are.na / read.cv-style** — Plain, list-first, almost no animation; information density as the style. Borrow: project index as a simple table (title, year, tags) with hover preview.

Common thread: 1 accent colour, hairline borders, mono labels + one display face, 1-2 signature interactions, consistent easing (e.g. cubic-bezier(.22,1,.36,1), ~0.6s).

## JOB B — Toolkits

| Toolkit | URL | Relevant pieces | License/cost | Fit |
|---|---|---|---|---|
| Motion (Framer Motion) | motion.dev | `useScroll`+`useTransform`, `layoutId` shared transitions, `AnimatePresence`, springs, `useMotionValue` for cursor spotlight; Motion+ paid extras (e.g. Cursor, Ticker) | Core MIT, Motion+ paid | Already in stack |
| GSAP | gsap.com | SplitText (masked line/char reveals), ScrollTrigger (pin/scrub), Flip, ScrambleText | Free incl. plugins (verified), custom "no-compete" terms | Good alongside Framer; use for text and pinned scroll; avoid animating same element with both |
| Lenis | lenis.darkroom.engineering | Smooth scroll; `lenis/react`; sync with ScrollTrigger | MIT | Drop-in; Framer `useScroll` works with it |
| Aceternity UI | ui.aceternity.com | Spotlight, Text Generate, Bento grid, Hover cards, Floating dock | Free base, Pro paid; copy-paste | Framer-based, often flashy — cherry-pick |
| Magic UI | magicui.design | Animated beam, Blur Fade, Dock, Number ticker, Border beam, Dot/grid pattern | MIT, Pro templates paid | Framer; Tailwind-based (convert to inline) |
| Motion Primitives | motion-primitives.com (ibelick) | Text effect, Text shimmer, Morphing dialog, Spotlight, Magnetic, Cursor, Transition panel | Free; Pro blocks | Best match: motion/react, minimal taste |
| React Bits | reactbits.dev | Text animations (split, scramble, blur), Backgrounds (grain, aurora), Micro interactions, 4 variants (JS/TS, CSS/Tailwind) | Source-copy, check GitHub licence (reported MIT + Commons Clause) | CSS variant = no Tailwind needed; some use GSAP/three |
| Cult UI | cult-ui.com | Expandable cards, Dynamic island, Text gradient scroll, Minimal card | MIT, shadcn registry | Framer; Tailwind |
| shadcn/ui | ui.shadcn.com | Command (Cmd-K), Dialog, Tooltip primitives (Radix) | MIT | Tailwind-centric; use Radix + cmdk directly |
| Animata | animata.design | Text/hover/card micro-effects | MIT | Tailwind + some CSS keyframes; convert |
| Codrops | tympanus.net/codrops | Tutorials + demos: hover image distortion, text reveals, grid-to-detail, cursor effects | Free demos, licence per demo (mostly MIT) | Vanilla/GSAP/three; port ideas |
| Theatre.js | theatrejs.com | Timeline-authored animation | Apache-2.0 | Overkill for minimal portfolio; skip |
| View Transitions API | developer.mozilla.org/docs/Web/API/View_Transition_API | Cross-page/route morph (thumb to hero), `view-transition-name` | Free, native; Chromium/Safari, Firefox catching up | Works with pushState router via `document.startViewTransition`; progressive enhancement |

Default recommendation: Lenis + Motion + Motion Primitives patterns, GSAP SplitText only for headline reveals.

## Font pairings (editorial-minimal)

1. **Instrument Serif (Google, free) + Geist Mono (free)** — current direction, safe.
2. **Fraunces (Google, free, variable) + Inter Tight / JetBrains Mono** — warmer display.
3. **Cabinet Grotesk or Satoshi (Fontshare, free) + JetBrains Mono** — sharp modern grotesk, one family for display+body.
4. **Gambarino (Fontshare, free) + General Sans (Fontshare, free)** — editorial serif over neutral sans.
5. **Neue Montreal (Pangram Pangram, free personal / paid commercial) + PP Editorial New (PP, free personal, paid commercial)** — the classic editorial look; paid for public site.
6. **Söhne/Tiempos (Klim, paid) or Velvetyne picks like Gaiju/Mercure (free, OFL)** — Klim for premium paid; Velvetyne for free experimental character.

## Micro-detail resources

- **Grain/noise**: SVG `feTurbulence` data-URI overlay at 3-6% opacity with `mix-blend-mode`; React Bits grain/noise backgrounds; grainy-gradients (CSS-Tricks "Grainy Gradients"); free noise PNG tiles from transparenttextures.com.
- **Cursor**: Motion Primitives `Cursor`; a ~30-line `useMotionValue`+`useSpring` follower (dot that grows on links, shows "View" on projects); Magnetic buttons (Motion Primitives/Magic UI).
- **Sound**: use.sound / `use-sound` (Howler wrapper) with tiny UI ticks; Joshua Comeau's "sounds on interaction" article for restraint; mute by default, opt-in toggle; free packs from freesound.org (check CC0) and Kenney UI audio (CC0).
- **Easing/spring tokens**: easings.net, Framer `type:'spring', stiffness:300, damping:30`; define once in a constants file.
