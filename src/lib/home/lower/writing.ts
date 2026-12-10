// Home Writing list: on wide screens with a mouse, the reading panel beside the list shows the opening
// of the hovered (or focused) post. It starts on the newest post and keeps the last one shown, so it
// never changes when the pointer leaves. Pure class swaps, no loop. Owner: home-lower.
export function initWritingPeek(): void {
  const list = document.getElementById('posts'), pv = document.getElementById('wrpv')
  if (!list || !pv) return
  const xs = [...pv.children] as HTMLElement[]
  const show = (e: Event): void => {
    const i = Number((e.target as HTMLElement).closest<HTMLElement>('a[data-i]')?.dataset.i)
    if (Number.isNaN(i) || xs[i]?.classList.contains('on')) return
    xs.forEach((x, j) => x.classList.toggle('on', j === i))
  }
  list.addEventListener('mouseover', show)
  list.addEventListener('focusin', show)
}
