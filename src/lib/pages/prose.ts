// Heading anchors copy their link; code blocks copy their code.
import { toast } from '../toast'

export function initProse(reduce: boolean): void {
  document.addEventListener('click', e => {
    const t = e.target as Element
    const anc = t.closest<HTMLAnchorElement>('.anc')
    if (anc) {
      e.preventDefault(); history.replaceState(null, '', anc.hash)
      document.getElementById(anc.hash.slice(1))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
      navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'), () => {})
    }
    const cp = t.closest<HTMLButtonElement>('.cpy')
    if (cp) {
      const code = cp.parentElement?.querySelector('pre')?.innerText || ''
      navigator.clipboard?.writeText(code).then(() => { cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1400) }, () => {})
    }
  })
}
