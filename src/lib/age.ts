// Live age: the hero's #age, every {age} / {years} written in content ([data-age] / [data-years],
// made by lib/content.ts) and anything else that says how old I am. Runs on every page, so a page
// built before my birthday still says the right number after it.
import { BIRTH } from '../data/site'

/** Whole years since BIRTH, in the visitor's local calendar. */
export function ageNow(n = new Date()): number {
  let a = n.getFullYear() - BIRTH.getFullYear()
  if (n < new Date(n.getFullYear(), BIRTH.getMonth(), BIRTH.getDate())) a--
  return a
}

export function setAge(): void {
  const a = ageNow()
  const el = document.getElementById('age')
  if (el) el.textContent = String(a)
  document.querySelectorAll<HTMLElement>('[data-age]').forEach(s => { s.textContent = String(a) })
  // years since I started building, at 14
  document.querySelectorAll<HTMLElement>('[data-years]').forEach(y => { y.textContent = String(Math.max(1, a - 14)) })
}
