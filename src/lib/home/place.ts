// Coming back to the home page lands where you left it. The browser does that for its Back button; this
// does it for the links that lead home (the "shorya" logo, Home in the breadcrumbs), within one tab.
// The place is kept as "this far into that section" and not as a pixel count, because the graphs above
// it are drawn by script and the page is shorter until they are.
import { STORAGE } from '../../data/site'

/** Inline script at the end of <main> in pages/index.astro: go there before the first paint. */
export const PLACE_BOOT = `window.__place=function(){try{
if(document.documentElement.dataset.mode==='machine'||location.hash)return 0;
var n=performance.getEntriesByType('navigation')[0],r=document.referrer&&new URL(document.referrer);
if(!n||n.type!=='navigate'||!r||r.origin!==location.origin||r.pathname==='/')return 0;
var p=JSON.parse(sessionStorage.getItem('${STORAGE.place}')||'null'),e=p&&document.querySelector('.below').children[p[0]];
if(!e)return 0;scrollTo({top:e.getBoundingClientRect().top+scrollY+p[1],behavior:'instant'});return 1}catch(e){return 0}};window.__place()`

/** Call after everything on the page has been drawn, before the reveals start. */
export function initPlace(): void {
  const w = window as unknown as { __place?: () => number }
  if (w.__place?.()) {
    // what you were looking at is simply there; only what's further down still arrives
    document.querySelectorAll<HTMLElement>('.rv:not(.in)').forEach(el => {
      const box = el.classList.contains('rise') && el.parentElement ? el.parentElement : el
      if (box.getBoundingClientRect().top > innerHeight) return
      el.style.transition = 'none'; el.classList.add('in')
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = '' }))
    })
  }
  addEventListener('pagehide', () => {
    try {
      const kids = [...document.querySelector('.below')!.children], i = kids.findLastIndex(k => (k as HTMLElement).offsetHeight > 0 && getComputedStyle(k).position !== 'fixed' && k.getBoundingClientRect().top <= 0)
      if (i < 0 || document.documentElement.dataset.mode === 'machine') sessionStorage.removeItem(STORAGE.place)
      else sessionStorage.setItem(STORAGE.place, JSON.stringify([i, Math.round(-kids[i]!.getBoundingClientRect().top)]))
    } catch { /* storage blocked */ }
  })
}
