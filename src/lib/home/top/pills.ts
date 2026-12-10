// Small hero/header behaviours: email copy pill, [data-copy] links (machine mode), résumé toast, age.
import { BIRTH, EMAIL } from '../../../data/site'
import { toast } from '../../toast'

export function initMail(): void {
  const mail = document.getElementById('mail')
  const label = mail?.querySelector('.cpt')
  if (!mail || !label) return
  let t = 0
  mail.addEventListener('click', () => {
    void navigator.clipboard?.writeText(EMAIL)
    navigator.vibrate?.(12)
    mail.classList.add('done'); label.textContent = 'Copied ✓'
    clearTimeout(t)
    t = window.setTimeout(() => { mail.classList.remove('done'); label.textContent = 'Copy' }, 1800)
  })
  document.addEventListener('click', e => {
    if (!(e.target as Element).closest?.('[data-copy]')) return
    e.preventDefault()
    void navigator.clipboard?.writeText(EMAIL)
    toast('Email copied')
  })
}

export function initResume(): void {
  const r = document.getElementById('resume')

}

/** Whole years since BIRTH, in the visitor's local calendar (as the old page did). */
export function setAge(): void {
  const el = document.getElementById('age')
  if (!el) return
  const n = new Date(), b = BIRTH
  let a = n.getFullYear() - b.getFullYear()
  if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--
  el.textContent = String(a)
  // years since I started building, at 14 (content/about/about.md's {years})
  document.querySelectorAll<HTMLElement>('[data-years]').forEach(y => { y.textContent = String(Math.max(1, a - 14)) })
}
