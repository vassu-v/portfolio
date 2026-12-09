// Phone experience: a vertical git log, newest at the top. The rows are rendered at build time
// (Experience.astro); this draws the branch lines against their live offsets and opens a row on tap.
// Owner: home-lower.
import { assignLanes } from './graph'

export function initVGraph(): void {
  const vg = document.getElementById('vg'), svg = document.getElementById('vgsvg') as SVGSVGElement | null
  const rows = document.getElementById('vrows')
  if (!vg || !svg || !rows) return
  const { branches } = assignLanes()

  function draw(): void {
    if (!vg!.offsetParent) return
    const list = [...rows!.children] as HTMLElement[], H = vg!.scrollHeight
    svg!.setAttribute('width', String(vg!.clientWidth)); svg!.setAttribute('height', String(H))
    svg!.style.height = H + 'px'; svg!.style.width = vg!.clientWidth + 'px'
    const top = (r: HTMLElement) => r.classList.contains('merge') ? r.offsetTop + 7 : r.offsetTop + 12 + 21
    const MX = 20, LX = (l: number) => MX + (l + 1) * 18
    const yH = top(list[0]), last = list.at(-1)!
    let o = `<path class="br" data-b="main" d="M${MX} ${yH} V ${top(last) + 18}" stroke="var(--text3)"/>`
    branches.forEach(b => {
      const rs = list.find(r => r.dataset.k === b.k && r.dataset.kind === 'start')!
      const re = list.find(r => r.dataset.k === b.k && r.dataset.kind === 'end')
      const x = LX(b.lane), yS = top(rs)
      let d = `M${MX} ${yS + 16} C ${MX} ${yS + 6}, ${x} ${yS + 10}, ${x} ${yS}`
      if (re) {
        const yE = top(re)
        d += ` V ${yE + 16} C ${x} ${yE + 6}, ${MX} ${yE + 10}, ${MX} ${yE}`
        o += `<circle data-b="${b.k}" cx="${MX}" cy="${yE}" r="4.5" fill="var(--bg)" stroke="${b.col}" stroke-width="2"/>`
      } else d += ` V ${yH + 18 + b.lane * 6} C ${x} ${yH + 6}, ${MX + 6} ${yH}, ${MX} ${yH}`
      o += `<path class="br" data-b="${b.k}" d="${d}" stroke="${b.col}"/><circle data-b="${b.k}" cx="${x}" cy="${yS}" r="4.5" fill="${b.col}"/>`
    })
    o += `<circle class="now" cx="${MX}" cy="${yH}" r="6.5" fill="var(--green)"/>`
    svg!.innerHTML = o
  }

  rows.addEventListener('click', e => {
    const r = (e.target as Element).closest<HTMLElement>('.vr.start')
    if (!r) return
    const was = r.classList.contains('open')
    rows.querySelectorAll('.vr.open').forEach(x => x.classList.remove('open'))
    vg.classList.toggle('focus', !was)
    svg.querySelectorAll<SVGElement>('[data-b]').forEach(x => x.classList.toggle('hi', !was && x.dataset.b === r.dataset.k))
    if (!was) r.classList.add('open')
  })
  draw()
  new ResizeObserver(draw).observe(rows)
  addEventListener('resize', draw)
}
