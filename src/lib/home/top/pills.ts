// Small hero/header behaviours: email copy pill, [data-copy] links (machine mode), résumé toast, age.
import { EMAIL } from '../../../data/site'
import { toast } from '../../toast'
import { play } from '../../sound'

export function initMail(): void {
  const mail = document.getElementById('mail')
  const label = mail?.querySelector('.cpt')
  if (!mail || !label) return
  let t = 0
  mail.addEventListener('click', () => {
    void navigator.clipboard?.writeText(EMAIL)
    navigator.vibrate?.(12); play('chime')
    mail.classList.add('done'); label.textContent = 'Copied ✓'
    clearTimeout(t)
    t = window.setTimeout(() => { mail.classList.remove('done'); label.textContent = 'Copy' }, 1800)
  })
  document.addEventListener('click', e => {
    if (!(e.target as Element).closest?.('[data-copy]')) return
    e.preventDefault()
    void navigator.clipboard?.writeText(EMAIL)
    play('chime'); toast('Email copied')
  })
}

export function initResume(): void {
  const r = document.getElementById('resume')

}

export { setAge } from '../../age'
