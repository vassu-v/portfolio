import { hirePills } from '../../hire'
import { ROLE, CITY } from '../../../data/site'
// Desktop experience: a horizontal git graph. Every distinct event month gets a column (ordinal x),
// branches leave main and merge back (or run on into HEAD), hover/click focuses one and fills the card.
// Owner: home-lower.
import { assignLanes, ago, mkey, headDot, type LanedBranch } from './graph'
import type { YM } from '../../../data/experience'

export function initHGraph(): void {
  const hg = document.getElementById('hg'), svg = document.getElementById('hgsvg') as SVGSVGElement | null
  const card = document.getElementById('hgcard'), scroll = hg?.querySelector<HTMLElement>('.hg-scroll')
  if (!hg || !svg || !card || !scroll) return
  const { branches, lanes: nLanes } = assignLanes()
  let locked: string | null = null

  function build(): void {
    const ev = new Set<number>()
    branches.forEach(b => { ev.add(mkey(b.from)); if (b.to) ev.add(mkey(b.to)); (b.commits ?? []).forEach(c => ev.add(mkey(c))) })
    const cols = [...ev].sort((a, b) => a - b), N = cols.length + 1
    const avail = scroll!.clientWidth || 900, minStep = 86, L = 26, Rpad = 34
    const W = Math.max(avail, L + N * minStep + Rpad), step = (W - L - Rpad) / N
    const X = (m: YM) => L + (cols.indexOf(mkey(m)) + .5) * step, xHead = W - Rpad
    const gap = 38, H = 46 + nLanes * gap + 34, mainY = H - 34, lane = (i: number) => mainY - (i + 1) * gap
    svg!.setAttribute('viewBox', `0 0 ${W} ${H}`); svg!.style.width = W + 'px'; svg!.style.height = H + 'px'
    scroll!.classList.toggle('fits', W <= avail + 1)
    let o = `<path class="br" data-b="main" d="M${L} ${mainY} H ${xHead}" stroke="var(--text3)"/><path class="hit" data-b="main" d="M${L} ${mainY} H ${xHead}"/>`
    branches.forEach((b: LanedBranch) => {
      const y = lane(b.lane), x0 = X(b.from), r = Math.min(24, (mainY - y) * .55)
      const up = `M${x0 - r} ${mainY} C ${x0} ${mainY}, ${x0} ${y}, ${x0 + r} ${y}`
      let d: string
      if (b.to) {
        const xe = X(b.to)
        d = `${up} H ${xe - r} C ${xe} ${y}, ${xe} ${mainY}, ${xe + r} ${mainY}`
        o += `<path class="br" data-b="${b.k}" d="${d}" stroke="${b.col}"/>`
        o += `<circle class="cm" data-b="${b.k}" cx="${xe + r}" cy="${mainY}" r="5" fill="var(--bg)" stroke="${b.col}" stroke-width="2.2"/>`
      } else {
        const join = xHead - 30 - b.lane * 14
        d = `${up} H ${join} C ${xHead - 6} ${y}, ${xHead} ${y + (mainY - y) * .35}, ${xHead} ${mainY}`
        o += `<path class="br" data-b="${b.k}" d="${d}" stroke="${b.col}"/>`
      }
      o += `<path class="hit" data-b="${b.k}" d="${d}"/>`
      o += `<circle class="cm" data-b="${b.k}" cx="${x0 + r}" cy="${y}" r="4.5" fill="${b.col}"/>`
      ;(b.commits ?? []).forEach(c => { o += `<circle class="cm" data-b="${b.k}" cx="${X(c)}" cy="${y}" r="4.5" fill="${b.col}"/>` })
      o += `<text class="lbl" data-b="${b.k}" x="${x0 + r + 8}" y="${y - 9}" fill="${b.col}">${b.name} <tspan class="ago">${ago(b.from)}</tspan></text>`
    })
    o += `<text class="headlbl" x="${xHead}" y="${mainY + 22}" text-anchor="end">HEAD → main</text>`
    svg!.innerHTML = o
    headDot(scroll!, xHead, mainY, 7)
    svg!.querySelectorAll<SVGPathElement>('.br').forEach(p => p.style.setProperty('--len', String(p.getTotalLength())))
    if (!hg!.dataset.drawn) svg!.classList.add('draw')
    svg!.querySelectorAll('.hit').forEach(h => h.setAttribute('data-cur', 'details'))
  }

  function cardHTML(k: string): string {
    if (k === 'main') return `<div class="hg-in"><span class="sw" style="background:var(--text2)"></span><h3>main<span>me</span></h3><span class="per">building since 2022</span>
    <p>${ROLE[0]!.toUpperCase() + ROLE.slice(1)} from ${CITY}. Every role branches off here, and what I learn there merges back into what I build next.</p></div>`
    const b = branches.find(x => x.k === k)!
    return `<div class="hg-in" style="border-color:${b.col}55"><span class="sw" style="background:${b.col}"></span><h3>${b.name}<span>${b.type}</span></h3>
    <span class="per">${b.to ? `${ago(b.from)} · ended ${ago(b.to)}` : `since ${ago(b.from).replace(' ago', '')} · ongoing`}</span>
    <div class="roles">${b.roles.map(([r, p]) => `<span><b>${r}</b> · ${p}</span>`).join('')}</div><p>${b.desc}</p>${b.links?.length ? `<div class="xp-lk">${b.links.map(([l, u]) => `<a class="hl-src" href="${u}" target="_blank" rel="noopener" data-cur="open">${l}<svg class="arw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></a>`).join('')}</div>` : ''}${b.type === 'freelance' ? hirePills() : ''}</div>`
  }

  // The card keeps the height of its tallest entry from the start, so hovering never resizes the
  // section; only the content inside it changes.
  const keys = ['main', ...branches.map(b => b.k)]
  function size(): void {
    const m = document.createElement('div')
    m.className = 'hg-measure'
    card!.append(m)
    let max = 0
    keys.forEach(k => { m.innerHTML = cardHTML(k); max = Math.max(max, m.offsetHeight) })
    m.remove()
    card!.style.minHeight = max + 'px'
  }

  let shown = ''
  function showCard(k: string): void {
    if (k === shown) return
    shown = k
    card!.innerHTML = `<div class="hg-cur">${cardHTML(k)}</div>`
  }

  let hot: string | null = null
  function focus(k: string | null): void {
    hot = k
    svg!.classList.toggle('focus', !!k)
    svg!.querySelectorAll<SVGElement>('[data-b]').forEach(e => e.classList.toggle('hi', e.dataset.b === k))
    showCard(k ?? 'main')
  }

  // Click pins a branch: while pinned, hovering other branches changes nothing. Click it again,
  // or click empty space in the graph, to unpin.
  const target = (e: Event) => (e.target as Element).closest<SVGElement>('[data-b]')
  svg.addEventListener('pointerover', e => { if (locked) return; const t = target(e); if (t) focus(t.dataset.b!) })
  hg.addEventListener('pointerleave', () => focus(locked))
  svg.addEventListener('click', e => { const t = target(e); locked = t && locked !== t.dataset.b ? t.dataset.b! : null; focus(locked ?? t?.dataset.b ?? null) })
  // A click anywhere outside the graph and its card unpins too.
  document.addEventListener('click', e => { if (locked && !hg.contains(e.target as Node)) { locked = null; focus(null) } })

  build()
  size()
  document.fonts?.ready.then(size)
  focus(null)
  let lastW = card.clientWidth
  new ResizeObserver(() => {
    build(); if (hg.dataset.drawn) svg.classList.add('drawn')
    if (card.clientWidth !== lastW) { lastW = card.clientWidth; size() }
    focus(hot)
  }).observe(scroll)
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !hg.dataset.drawn) {
      hg.dataset.drawn = '1'
      requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add('drawn')))
    }
  }, { threshold: .3 }).observe(hg)
}
