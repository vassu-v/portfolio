// Blog index: category pill, tag filter (topic chips), search with snippets, all mirrored in the URL
// (?c=…&tag=…&q=…). Rows that stay keep still; rows that come back fade in.
import { fadeIn, prefersReducedMotion } from '../motion'
import { isTyping } from '../theme'
import { seg } from '../pages/seg'
import { loadIndex, snippet, escHtml, type SearchIndex } from './search'

export function initBlogFilters(): void {
  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!
  const reduce = prefersReducedMotion()
  const rows = [...document.querySelectorAll<HTMLAnchorElement>('.pr')]
  const q = $<HTMLInputElement>('#q'), empty = $('#empty'), emptyQ = $('#emptyQ'), activeTag = $('#activeTag'), segEl = $('.seg')
  const chips = [...document.querySelectorAll<HTMLAnchorElement>('.topics .chip')]
  const params = new URLSearchParams(location.search)
  const st = { c: params.get('c') || '', tag: params.get('tag') || '', q: params.get('q') || '' }
  let index: SearchIndex | null = null
  const loadBody = () => loadIndex().then(ix => { if (ix && !index) { index = ix; apply(false) } })

  const segApi = seg(segEl, b => { st.c = b.dataset.c || ''; apply() }, reduce)
  function apply(animate = true) {
    const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean)
    if (terms.length && !index) loadBody()
    const shown: HTMLElement[] = []
    rows.forEach(r => {
      const meta = r.dataset.s || '', b = index?.low.get(r.dataset.slug!) || ''
      const inMeta = terms.every(t => meta.includes(t)), inAll = terms.every(t => meta.includes(t) || b.includes(t))
      const ok = (!st.c || r.dataset.cat === st.c) && (!st.tag || (r.dataset.tags || '').split(' ').includes(st.tag)) && (!terms.length || inAll)
      const was = !r.classList.contains('hide'); r.classList.toggle('hide', !ok)
      const sn = r.querySelector<HTMLElement>('.snip')!, html = ok && terms.length && !inMeta ? snippet(index, r.dataset.slug!, terms) : ''
      sn.hidden = !html; sn.innerHTML = html
      if (ok && !was) shown.push(r)
    })
    document.querySelectorAll('.yr').forEach(y => y.classList.toggle('hide', !y.querySelector('.pr:not(.hide)')))
    empty.hidden = !rows.every(r => r.classList.contains('hide'))
    emptyQ.textContent = st.q ? `“${st.q}”` : 'that filter'
    activeTag.hidden = !st.tag
    if (st.tag) activeTag.innerHTML = `Tagged <button type="button" class="chip on" data-cur="clear">${escHtml(st.tag.replace(/-/g, ' '))}</button>`
    chips.forEach(c => c.classList.toggle('on', c.dataset.tag === st.tag))
    if (animate) fadeIn(shown, reduce)
    const u = new URLSearchParams(); if (st.c) u.set('c', st.c); if (st.tag) u.set('tag', st.tag); if (st.q) u.set('q', st.q)
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''))
  }

  segApi.set(segEl.querySelector<HTMLButtonElement>(`button[data-c="${CSS.escape(st.c)}"]`) || segEl.querySelector('button')!)
  q.value = st.q
  let tq = 0
  q.addEventListener('input', () => { clearTimeout(tq); tq = window.setTimeout(() => { st.q = q.value.trim(); apply() }, 90) })
  q.addEventListener('focus', loadBody, { once: true })
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; st.q = ''; apply(); q.blur() } })
  addEventListener('keydown', e => { if (e.key === '/' && !isTyping(e) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); q.focus() } })
  activeTag.addEventListener('click', e => { if ((e.target as Element).closest('button')) { st.tag = ''; apply() } })
  chips.forEach(c => c.addEventListener('click', e => {
    e.preventDefault(); st.tag = st.tag === c.dataset.tag ? '' : c.dataset.tag || ''; apply()
    $('#posts').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }))
  $('#reset').onclick = () => { st.c = ''; st.tag = ''; st.q = ''; q.value = ''; segApi.set(segEl.querySelector('button')!); apply() }
  apply(false)
}
