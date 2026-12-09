# 01 - Minimal dev/designer-engineer portfolios with crafted motion

Method note: WebFetch returns text only (no CSS/JS/screenshots). "Live" = page fetched and returned real content on 2026-12-08 (Y), fetch errored (ERR), or not fetched this session (N/F, from prior knowledge; re-check before copying). Interaction/type/color notes are from prior knowledge of the sites plus page structure; treat as "verify in browser" before cloning. Dropped: cassie.codes (site now a farewell note), aristidebenoist.com (fetch yielded no usable content; it is WebGL-heavy, not minimal).

## Tier A - restraint + craft (best fit)

### 1. Rauno Freiberg - https://rauno.me (live: Y)
- Structure: name + one-line bio, then a plain link list (Craft, History of Software Design, Projects, Field Notes, years). Zero hero imagery.
- Type/color: Inter-family sans, near-monochrome, tiny type, theme-aware.
- Signature: "Craft" pages are tiny polished interaction demos (devouring-details style); email item swaps to "Copied" on click; custom cursors and spring-physics micro-demos.
- Implement: `AnimatePresence mode="wait"` swapping label text; per-demo components with `useSpring`.
- Steal: a "Craft" row on the homepage linking to 3-4 micro-interaction demos; copy-email-with-state-swap.

### 2. Paco Coursey - https://paco.me (live: Y)
- Structure: name, tagline, sections Building / Projects / Writing / Now / Connect; link + one-line description rows.
- Type/color: system/Geist-like sans, white or near-black, one muted gray for descriptions.
- Signature: speed. Cmd+K style palette, instant theme switch, hover states that dim sibling rows.
- Implement: `group-hover` equivalent via parent hover state, siblings to opacity .4 with Framer `animate`.
- Steal: sibling-dimming list hover and a "Now" section.

### 3. Emil Kowalski - https://emilkowal.ski (live: Y)
- Structure: single column, "Today" intro, Projects (Sonner, Vaul, animations.dev), Writing list.
- Type/color: neutral sans, light/dark, hairline spacing.
- Signature: motion is the product: spring-eased list hovers, toast/drawer demos, crisp ease-out curves (custom cubic-beziers, never default).
- Implement: shared easing tokens (`[0.23,1,0.32,1]`), `whileHover`/`whileTap` scale .97 on every pressable.
- Steal: easing/duration tokens and tap-scale on every button; embed a live mini-demo of Buy4Chai's pay button.

### 4. Samuel Kraft - https://samuelkraft.com (live: Y)
- Structure: avatar, name, bio, social row, Projects as image cards, numbered Posts list.
- Type/color: clean sans, light/dark, generous leading.
- Signature: project cards with multi-image previews that fan/scatter; layout-animated image stacks.
- Implement: Framer `layoutId` + spring on stacked images; hover fans rotate/translate.
- Steal: fanned image stack per project (suits your ScatterStack idea).

### 5. Jakub Krehel - https://jakub.kr (live: Y)
- Structure: name + tagline, Projects list, Writing list, links. Text only.
- Type/color: sans, monochrome; motion detail lives in the "Interfaces"/"Loading" pages.
- Signature: staggered blur-in entrance of text blocks on load; articles with embedded animated demos.
- Implement: stagger children `{opacity:0,y:8,filter:'blur(4px)'}` -> visible, 40-60ms delay.
- Steal: the blur+rise stagger on first paint; cheap, high perceived polish.

### 6. Jhey Tompkins - https://jhey.dev (live: Y)
- Structure: tiny header (Index/Email/AMA/Follow), intro, numbered "Latest" prototypes, status footer with weather/time/Spotify.
- Type/color: mono + sans mix, dark-friendly.
- Signature: playful prototype index; living footer (local weather, time, now-playing, revision hash).
- Implement: footer fetches Kolkata time via `Intl`, optional weather API; hash from `import.meta.env`.
- Steal: live Kolkata clock + build hash in footer.

### 7. Brittany Chiang - https://brittanychiang.com (live: Y)
- Structure: fixed left column (name, nav anchors, socials), scrolling right column (About, Experience, Projects, Writing).
- Type/color: Inter, navy + teal accent, spotlight.
- Signature: scroll-spy nav (active section line grows), cursor-following radial spotlight, list hover dims others, TARDIS click easter egg.
- Implement: `useInView` per section drives nav width; `mousemove` sets CSS vars for radial-gradient.
- Steal: scroll-spy index with growing line; spotlight (use your `--cu` color).

### 8. Joshua Comeau - https://www.joshwcomeau.com (live: Y)
- Structure: article-heavy; header nav, cards, categories.
- Signature: sound toggle, dark-mode toggle with a nice sun/moon morph, wiggle/sparkle on hover, playful illustrated bits; ambient sound design.
- Implement: Framer path morph on toggle; tiny WebAudio/howler blips (muted by default).
- Steal: theme toggle morph and optional sound.

### 9. Maxime Heckel - https://maximeheckel.com (live: Y)
- Structure: single column, topic blocks (shaders, post-processing, raymarching), project cards, blog marquee, contact with a "magic word" bot check.
- Signature: shader/WebGL header and light effects; Resize/Move/Rotate interaction samples.
- Implement: one lightweight fragment-shader canvas (OGL/raw WebGL) behind the hero, paused off-screen.
- Steal: a single subtle shader background, not a full 3D scene.

### 10. Lee Robinson - https://leerob.com (live: Y)
- Structure: text-first prose homepage, notes and posts lists.
- Signature: restraint as a statement; fast, no motion beyond link states.
- Steal (counter-example): how far plain type + good copy goes; use as the floor, then add 2-3 crafted moments.

## Tier B - motion-forward, still focused

### 11. Dennis Snellenberg - https://dennissnellenberg.com (live: Y)
- Structure: big name hero, 4 featured projects with category/year, "Let's work together" CTA, footer with local time.
- Type/color: large grotesk, dark with orange/pink accents.
- Signature: GSAP/Locomotive-style: multilingual "Hello" preloader, project rows reveal a cursor-following preview with scale-in, magnetic round buttons, curved page-end reveal, staggered letters in footer.
- Implement: `useMotionValue` + `useSpring` for follower; magnetic hook (pointer offset * 0.3 on `x/y`); clip-path reveal.
- Steal: hover-row cursor preview and magnetic CTA; keep the preloader to <1.2s.

### 12. Delba de Oliveira - https://delba.dev (live: ERR, ECONNRESET; retry)
- Known: minimal single column, animated hero text, tasteful hover on projects, dark theme.
- Steal: restrained entrance sequence. Verify before use.

### 13. Aristide Benoist - https://aristidebenoist.com (live: partial)
- Known: independent dev, WebGL intro, physics cursor interactions. Heavy; use only for ideas (draggable physics tags).

### 14. Cassie Evans - https://cassie.codes (live: Y but retired)
- Site is now a one-page goodbye note. Past version was the SVG/GSAP animation gold standard; reference for line-draw SVG signatures. Do not model structure.

## Tier C - from prior knowledge, not fetched this session (N/F; verify)
- Anthony Hobday (anthonyhobday.com): extremely minimal list of tiny tools/essays; steal the idea of a visual-rules page.
- Olaolu (olaolu.dev): dark, text-led, smooth section reveal.
- Tobias Ahlin (tobiasahlin.com): clean type, SVG/CSS motion demos in essays.
- Ryo Lu (ryo.lu): playful typographic, system-style UI.
- Linus (linus.dev): single-page, kinetic typography.
- Lynn and Tonic (lynnandtonic.com): illustrated, whimsical hover characters; contrast case for personality.
- Pedro Duarte (ped.ro): ultra-minimal text page.
- Wodniack (wodniack.dev): WebGL-heavy; likely too busy.
- Manu Ninja: dense blog, off-brief. Rsms (rsms.me): typographic, tool-focused. Bryant Codes, Shud.in, nicolasrouanne, sj.land, raphaelsalaja, chanhdai: unverified; spot-check if wanted.

## Patterns (ranked)
1. Staggered blur+rise entrance on first paint (Jakub, Emil): 40-60ms stagger, ease-out, under 600ms total.
2. Sibling-dimming list hover (Paco, Brittany): hovered row full opacity, others .4.
3. Cursor-following preview on project row hover (Dennis): spring follower + clip-path or scale reveal.
4. Scroll-spy index with growing progress line (Brittany).
5. Press feedback everywhere: whileTap scale .96-.98, 150ms (Emil).
6. One signature custom easing curve + spring tokens reused across the whole site.
7. Magnetic CTA / round button (Dennis); 1 or 2 per page only.
8. Living footer: local time (Kolkata), now-playing/status, build hash (Jhey, Dennis).
9. Theme toggle with a real morph (Josh) and instant, flash-free switch.
10. One ambient effect only: spotlight (Brittany) or tiny shader (Maxime), never both.

## Anti-patterns
1. Fade-up on every element with identical timing: reads as template.
2. Default CSS `ease`/`ease-in-out` and 300ms for everything.
3. Motion with no hierarchy: everything hovers/scales equally, so nothing feels special.
4. Heavy preloaders, full 3D/WebGL scenes, or Lenis smooth-scroll lag that hurt text readability and mobile.
5. Generic stack-badge grids and "Hi, I'm X" heroes with no point of view or concrete numbers; minimal needs sharp copy plus 2-3 crafted moments.

## Steal for Shorya (shortlist)
Hover-row preview + magnetic CTA (Dennis) for projects; sibling-dimming list and scroll-spy (Paco/Brittany); blur-rise stagger (Jakub); tap-scale and easing tokens (Emil); fanned image stacks for Buy4Chai/SarkarSathi (Samuel); Kolkata live clock footer (Jhey); a "Craft" row of micro-demos (Rauno), e.g. a UPI-pay button demo.
