// Dark/light theme. The no-flash bootstrap is inline in Base.astro (THEME_BOOTSTRAP below);
// this module wires the ◐ button and the `t` shortcut.
import { STORAGE } from '../data/site'

export type Theme = 'dark' | 'light'
export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(t: Theme): void {
  document.documentElement.dataset.theme = t
  localStorage.setItem(STORAGE.theme, t)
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
