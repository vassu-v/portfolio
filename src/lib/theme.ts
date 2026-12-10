// Dark/light theme. The no-flash bootstrap is inline in Base.astro (THEME_BOOTSTRAP below);
// this module wires the ◐ button and the `t` shortcut.
import { STORAGE } from '../data/site'

export type Theme = 'dark' | 'light'
export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

/**
 * Swap the theme in one step: element transitions are switched off for the swap (otherwise every
 * colour on the page animates at once, which is slow on phones) and, where supported, the whole
 * screen cross-fades as one composited snapshot instead.
 */
export function setTheme(t: Theme): void {
  const d = document.documentElement
  const swap = (): void => { d.classList.add('theme-swap'); d.dataset.theme = t }
  const done = (): void => { requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('theme-swap'))) }
  try { localStorage.setItem(STORAGE.theme, t) } catch {}
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(swap).finished.finally(done)
  } else { swap(); done() }
}
export const toggleTheme = (): void => setTheme(getTheme() === 'dark' ? 'light' : 'dark')

/** True when a key event comes from a text field (shortcuts must not fire there). */
export const isTyping = (e: Event): boolean => !!(e.target as Element | null)?.closest?.('input,textarea,select,[contenteditable]')

/**
 * Click on `#theme` toggles; pressing `t` clicks it. `ignore(e)` can veto the shortcut
 * (the home page ignores keys during the intro).
 */
export function initThemeToggle(opts: { button?: HTMLElement | null; ignore?: (e: KeyboardEvent) => boolean } = {}): void {
  const btn = opts.button ?? document.getElementById('theme')
  if (!btn) return
  btn.onclick = toggleTheme
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e) || opts.ignore?.(e)) return
    if (e.key === 't') btn.click()
  })
}

/**
 * Inline, render-blocking snippet for <head>: applies the saved theme (and, on the home page, the
 * saved human/machine mode) before first paint, and marks the document as scripted (`.js`).
 */
export const themeBootstrap = (withMode: boolean): string =>
  `(function(d){try{d.dataset.theme=localStorage.getItem('${STORAGE.theme}')||'dark'${withMode ? `;d.dataset.mode=localStorage.getItem('${STORAGE.mode}')||'human'` : ''}}catch(e){d.dataset.theme='dark'}d.classList.add('js')})(document.documentElement)`
