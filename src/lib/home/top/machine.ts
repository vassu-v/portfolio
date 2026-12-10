// Machine mode: the whole site as text. The lines are built at build time (machine-lines.ts, from
// lib/dossier.ts) and already sit in #machine, so search engines and agents read them; showing the
// block replays the line-by-line reveal (a CSS animation restarts whenever it goes from hidden to
// shown). Here only the live number is filled: uptime in days.
import { BIRTH } from '../../../data/site'

export function renderMachine(el: HTMLElement): void {
  const u = el.querySelector('#uptime')
  if (u) u.textContent = Math.floor((Date.now() - +BIRTH) / 864e5).toLocaleString('en-IN')
}
