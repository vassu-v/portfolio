# v4 phone audit

Tested 2026-12-09 at 375×812, 360×740 (and 390-class widths behave the same as 375), dark and light, after the intro finishes.
Measured with `getBoundingClientRect`/`scrollWidth` in the browser pane, so the numbers hold even where the pane's screenshots lag.
Nothing in `index.html` was changed. Every fix below is a snippet the main session can apply.

Good already: no page-level horizontal overflow in HUMAN mode (`scrollWidth` = viewport). The agent cursor is off on touch, the project-hover fan is hidden on touch, the
portrait + "Hi, I'm Shorya." row are above the fold (row bottom 585px of 740), body text 16.5px, and the Experience graph scrolls sideways with an edge fade.

---

## P1: broken

### 1. `.swap` class collision shrinks the whole page during HUMAN ⇄ MACHINE (also on desktop)
- **Seen:** while switching modes `main` measured **48px wide** (`width:36px` + padding). MACHINE text wrapped every 2–3 words (33 of 39 lines wrapped), and `document.scrollWidth` hit 398 on a 375 screen.
- **Why:** the Python skill icon's CSS `.swap{position:relative;width:36px;height:22px}` also matches `main.swap` (mode transition) and `.big.swap` (Stack content swap). The Stack square also shrinks to 36×22 for a moment when you switch tools.
- **Fix:** rename the icon class (CSS + markup).
```css
/* was .swap / .swap i … */
.xchg{position:relative;width:36px;height:22px}
.xchg i{position:absolute;width:14px;height:14px;border-radius:3px;top:4px;background:currentColor}
.xchg i:first-child{left:0;animation:sw 2s var(--ease) infinite}.xchg i:last-child{right:0;opacity:.45;animation:sw2 2s var(--ease) infinite}
```
```html
<button class="tool" data-k="python" …><div class="vis"><div class="xchg"><i></i><i></i></div></div></button>
```

### 2. Stack square opens on tap, then closes ~0.3s later
- **Seen:** simulated a real touch tap on React: `stk on` after 120ms, back to `stk` (closed) by 800ms.
- **Why:** touch fires `pointerleave` on the card right after the finger lifts, so the 260ms close timer runs. A second tap also closes, then the pending 90ms hover timer reopens it.
- **Fix:** hover logic for mouse only; taps toggle.
```js
tools.forEach(t=>{
  t.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(tOut);clearTimeout(tIn);tIn=setTimeout(()=>setTool(t.dataset.k),90);});
  t.addEventListener('click',()=>{clearTimeout(tIn);setTool(active===t.dataset.k?null:t.dataset.k);});
});
stkCard.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;clearTimeout(tIn);tOut=setTimeout(()=>setTool(null),260);});
/* close on outside tap */
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&active&&!stkCard.contains(e.target))setTool(null);});
```

### 3. Experience details card is cut off on phones
- **Seen:** at 360px the card's content is **328px wide inside a 275px box**. "since 8mo · ongoing" (`white-space:nowrap`, 118px column) forces a third grid column, and the description is clipped mid-sentence.
- **Fix:**
```css
@media (max-width:600px){
  .hg-in{grid-template-columns:auto 1fr}
  .hg-in .per{grid-column:2;white-space:normal;padding-top:0}
}
```

---

## P2: awkward

### 4. Header becomes two rows and eats 124px (17% of a 740 screen), sticky
- **Seen:** nav pill on row 1, Copy/theme/toggle on row 2 (`header` 124px tall). The header has no background, so text scrolls visibly through the gaps between pills (screenshot: "…days, 14h" showing beside the nav).
- **Fix:** one row on phones; the email pill collapses to an envelope icon; the header gets a soft backdrop only when lifted.
```css
@media (max-width:600px){
  header .pills{flex-wrap:nowrap;gap:6px}
  .pills .right{gap:6px}
  .pill.nav a:not(.logo){display:none}
  .mail .cp{max-width:none;padding:5px 10px;opacity:1;margin:0}
}
header.lifted{background:color-mix(in srgb,var(--bg) 70%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
```
Put an envelope icon in front of "Copy" in `#mail .cp` on phones, so it reads as *copy email* rather than a bare "Copy". Today the only visible word is "Copy", with no context.

### 5. Nav is inconsistent on phones
- **Seen:** only `shorya` and `experience` show. `work`, `writing` and `now` are hidden by `.hide-s`, but `experience` has no `.hide-s`, so the pill shows one random section.
- **Fix:** either hide all section links on phone (fix 4 does this) or give `experience` the same `hide-s` class. Phones don't need the anchor nav: the page is one scroll.

### 6. Section jumps land under the taller phone header
- **Seen:** `scroll-margin-top:84px`, but the header is 124px on phones, so after a jump to `#work` the heading sits 40px under the pills.
- **Fix:** applying fix 4 brings the header back to ~73px. Otherwise use `@media (max-width:600px){.sec{scroll-margin-top:136px}}`.

### 7. Experience graph opens at the oldest end on phones
- **Seen:** `.hg-scroll` scrollLeft 0 of 387. The visible part is Utsavy (1.5y ago); HEAD and the three open branches are off-screen right.
- **Fix:** start at "now", the part that matters most.
```js
/* after buildHG() and on resize */
if(hgscroll.scrollWidth>hgscroll.clientWidth)hgscroll.scrollLeft=hgscroll.scrollWidth;
```
and flip the edge fade to the left when scrolled right: `-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%)`.

### 8. Commit graph shows only January to May (21 of 53 weeks)
- **Seen:** `#graph` clientWidth 294 → 21 visible columns, and the cut-off column is clipped mid-cell at the right edge.
- **Fix:** show the most recent weeks and align them right:
```css
.graph{direction:rtl}          /* cells fill from the right… */
.graph i{direction:ltr}
```
Or build the grid with the newest week last and use `justify-content:end`. The best option is to render only `Math.floor(width/13)` columns with the newest week at the right, so no cell is clipped.

### 9. MACHINE mode columns are built for desktop
- **Seen:** fixed `padEnd(18)` columns at 13.5px mono, about 38 characters per line on a 375 screen, so every project line wraps into a ragged indent even once fix 1 is in.
- **Fix:** narrower columns and a slightly smaller font on phones.
```js
const PAD=matchMedia('(max-width:600px)').matches?11:18;   /* use PAD instead of 18 / 10 in machineText() */
```
```css
@media (max-width:600px){.machine{font-size:12.5px;line-height:1.7}}
```

### 10. Tap targets under 44px
- **Seen:** theme 35×32, human/machine 35×32 each, nav links 32 tall, social buttons 34, Work links (`Live`, `Source`, `Paper`) and `All posts` **23px** tall, Stack project links 22px.
- **Fix:**
```css
@media (hover:none){
  .pill a,.pill button,.hm button{min-height:40px;min-width:40px}
  .row .ln a,.more-lk,.bproj a{padding:10px 0}
  .socials a{padding:10px 12px}
}
```

---

## P3: polish

11. **Tiny text:** "Now" sublines 12.5px, chips 12px, Experience relative labels ("8mo ago") 11.5px, `HEAD → main` 11px, and ORCID "iD" glyph 9px. Bump to 13px on phones: `@media (max-width:600px){.now li span,.chips span,.btags span{font-size:13px}}`. In the SVG, `.ago` and `.headlbl` are 12px.
12. **The fan loop runs forever on phones:** `requestAnimationFrame` keeps writing `transform` to the hidden `.fan` 60× a second, which wastes battery. Guard it: `if(matchMedia('(hover:hover)').matches){ (function loop(){…})(); }`.
13. **Commit-cell tooltip on touch** appears on tap and never hides. Hide it on `pointerup` for touch, or only bind `pointerover` when `e.pointerType==='mouse'`.
14. **The identity subtitle wraps** ("…student developer, / Kolkata") at 360. Shorten it on phones: put "Kolkata" on its own line deliberately, or drop the "Shoryavardhaan ·" prefix below 400px.
15. **Tapping anywhere on a Work row opens the first external link**, which is easy to trigger while scrolling with a thumb. On touch, only the explicit `Live/Source` links should open; drop the row-level `window.open` when `matchMedia('(hover:none)')`.

---

## Phone-specific ideas (in the site's taste)

1. **Make the Stack tiles a horizontal swipe on phone.** One row of 6 tiles scrolls sideways (scroll-snap), and the square below updates as each tile snaps to the centre. There's no hover, and it feels native to a thumb.
2. **Experience as a vertical graph on phone.** Rotate the same lane logic 90°: main runs down the left edge and branches step out to the right, newest at the top. It reads like a real `git log --graph` in a terminal, with no sideways scrolling and no cut-off card.
3. **Haptic copy:** on the email pill, `navigator.vibrate?.(12)` when it turns green. Barely there, but it makes the copy feel physical on Android.
4. **Pull-to-switch HUMAN/MACHINE:** a short overscroll at the very top flips modes, with the same blur transition. It's a hidden, earned interaction and doesn't need a hint, just like the desktop keyboard `M`.
