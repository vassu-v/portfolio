// Projects index: filter the case rows and side cards by stack. The seg pill holds the most used
// stacks; picking a rarer one from a card's chip shows it in the trailing "extra" button.
// State lives in ?stack=<slug> so filtered views can be linked.
import { fadeIn, prefersReducedMotion } from '../motion'
import { seg } from '../pages/seg'

export function initStackFilter(reduce = prefersReducedMotion()): void {
  const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)]
  const segEl = document.getElementById('stackSeg')
  if (!segEl) return
  const extra = segEl.querySelector<HTMLButtonElement>('.extra')!
  const items = $$('.case,.sc')
  const empty = document.getElementById('empty')!, emptyQ = document.getElementById('emptyQ')!
  const names = new Map($$<HTMLButtonElement>('button[data-stack]').filter(b => b.dataset.stack).map(b => [b.dataset.stack!, b.textContent || '']))
  let cur = new URLSearchParams(location.search).get('stack') || ''
  const api = seg(segEl, b => { cur = b.dataset.stack || ''; apply() }, reduce)

  function pick(s: string) {
    const b = s ? segEl!.querySelector<HTMLButtonElement>(`button[data-stack="${CSS.escape(s)}"]:not(.extra)`) : null
    if (s && !b) { extra.hidden = false; extra.dataset.stack = s; extra.textContent = names.get(s) || s; api.set(extra) }
    else { extra.hidden = true; extra.classList.remove('on'); api.set(b || segEl!.querySelector('button')!) }
  }
  function apply(animate = true) {
    const shown: HTMLElement[] = []
    items.forEach(it => {
      const ok = !cur || (it.dataset.stack || '').split(' ').includes(cur)
      const was = !it.classList.contains('hide'); it.classList.toggle('hide', !ok); if (ok && !was) shown.push(it)
    })
    $$('.grp').forEach(g => g.classList.toggle('hide', !g.querySelector('.case:not(.hide),.sc:not(.hide)')))
    $$('.case .chip,.sc .chip').forEach(c => c.classList.toggle('on', c.dataset.stack === cur))
    empty.hidden = items.some(i => !i.classList.contains('hide')); emptyQ.textContent = names.get(cur) || cur
    if (animate) fadeIn(shown, reduce)
    history.replaceState(null, '', location.pathname + (cur ? '?stack=' + encodeURIComponent(cur) : ''))
  }
  document.addEventListener('click', e => {
    const c = (e.target as Element).closest<HTMLElement>('.case .chip,.sc .chip'); if (!c) return
    e.preventDefault(); cur = cur === c.dataset.stack ? '' : c.dataset.stack || ''; pick(cur); apply()
    segEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' })
  })
  document.getElementById('reset')!.onclick = () => { cur = ''; pick(''); apply() }
  pick(cur); apply(false)
}
