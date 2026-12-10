// Home Writing list: on wide screens with a mouse, the reading panel beside the list shows the opening
// of the hovered (or focused) post, with a Read more button. It starts on the newest post and keeps
// the last one shown, so it never changes when the pointer leaves. Hover switches after the pointer
// rests on a row for a moment, so cutting across other rows on the way to Read more doesn't swap the
// post out from under you. Keyboard focus switches at once. Pure class swaps, no loop. Owner: home-lower.
const REST = 140

export function initWritingPeek(): void {
  const list = document.getElementById('posts'), pv = document.getElementById('wrpv')
  if (!list || !pv) return
  const xs = [...pv.children] as HTMLElement[]
  let t = 0
  const idx = (e: Event) => Number((e.target as HTMLElement).closest<HTMLElement>('a[data-i]')?.dataset.i)
  const show = (i: number): void => {
    if (Number.isNaN(i) || xs[i]?.classList.contains('on')) return
    xs.forEach((x, j) => x.classList.toggle('on', j === i))
  }
  list.addEventListener('mouseover', e => { const i = idx(e); clearTimeout(t); t = window.setTimeout(() => show(i), REST) })
  list.addEventListener('mouseleave', () => clearTimeout(t))
  list.addEventListener('focusin', e => show(idx(e)))
}
