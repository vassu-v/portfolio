// Stack card: hover (or tap) a tool tile and it grows into the big square below the tiles, its chips
// fly from the chip row into the square, and the card's height springs to fit. Moving between tiles
// while open swaps the contents in place; leaving the card shrinks the square back into its tile.
import { TOOLS, type ToolKey } from '../../../data/stack'
import { SPRING, flip, morph, spring } from '../../motion'
import { ARW } from '../../icons'

export function initStack(stk: HTMLElement): void {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
  const tools = [...stk.querySelectorAll<HTMLElement>('#tools .tool')]
  const chipsEl = $('chips'), btags = $('btags'), big = $('stkBig')
  const card = stk.closest<HTMLElement>('.card')!
  const chipEls = [...chipsEl.children] as HTMLElement[]
  chipEls.forEach((c, i) => c.dataset.i = String(i))
  const tileOf = (k: ToolKey) => tools.find(t => t.dataset.k === k)!
  let active: ToolKey | null = null, tIn = 0, tOut = 0

  /** put every chip that is in the big square back into the row, in its original order */
  function returnChips() {
    ;([...btags.children] as HTMLElement[]).forEach(c => {
      const after = ([...chipsEl.children] as HTMLElement[]).find(x => +x.dataset.i! > +c.dataset.i!)
      chipsEl.insertBefore(c, after ?? null)
    })
  }

  function fillBig(k: ToolKey) {
    const d = TOOLS[k]
    $('bname').textContent = d.name
    $('bline').textContent = d.line
    $('bvis').innerHTML = `<div class="bscale" style="--s:${k === 'three' ? 3.4 : 2.4};perspective:220px">${tileOf(k).querySelector('.vis')!.innerHTML}</div>`
    $('bproj').innerHTML = d.proj.map(([n, u]) => `<a href="${u}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''} data-cur="open">${n}${ARW}</a>`).join('')
  }

  function setTool(k: ToolKey | null) {
    if (k === active) return
    const prev = active
    active = k
    const h0 = card.getBoundingClientRect().height
    tools.forEach(t => t.classList.toggle('act', t.dataset.k === k))
    const chipsNow = k ? TOOLS[k].tags.map(t => chipEls.find(x => x.dataset.t === t)).filter((c): c is HTMLElement => !!c) : []

    if (k && prev) { // already open: swap contents in place, nothing under the cursor moves
      big.classList.add('swap')
      setTimeout(() => {
        flip(chipEls, () => { returnChips(); fillBig(k); chipsNow.forEach(c => btags.appendChild(c)) }, 28)
        big.classList.remove('swap')
      }, 160)
      return
    }

    let ghost: HTMLElement | null = null, gr: DOMRect | null = null
    if (!k && prev) { // closing: a fixed clone of the square shrinks back into its tile
      gr = big.getBoundingClientRect()
      ghost = big.cloneNode(true) as HTMLElement
      ghost.removeAttribute('id')
      Object.assign(ghost.style, { position: 'fixed', left: gr.left + 'px', top: gr.top + 'px', width: gr.width + 'px', height: gr.height + 'px', margin: 0, zIndex: 30, display: 'grid' })
      document.body.appendChild(ghost)
    }
    const fromTile = k ? tileOf(k).getBoundingClientRect() : null
    flip(chipEls, () => {
      returnChips()
      stk.classList.toggle('on', !!k)
      if (k) { fillBig(k); chipsNow.forEach(c => btags.appendChild(c)) }
    }, 28)
    if (k && fromTile) {
      const to = big.getBoundingClientRect()
      big.classList.add('fresh')
      morph(big, fromTile, to)
      setTimeout(() => big.classList.remove('fresh'), SPRING.duration * .35)
    }
    if (ghost && gr && prev) {
      const g = ghost, r = gr, target = tileOf(prev).getBoundingClientRect()
      g.querySelectorAll<HTMLElement>('.bvis,.binfo').forEach(x => x.style.opacity = '0')
      const a = spring(g, [
        { transform: 'none', borderRadius: '16px' },
        { transform: `translate(${target.left - r.left}px,${target.top - r.top}px) scale(${target.width / r.width},${target.height / r.height})`, borderRadius: '12px', opacity: .2 },
      ], { fill: 'forwards' })
      a.onfinish = () => g.remove()
      setTimeout(() => g.remove(), SPRING.duration + 250)
    }
    const h1 = card.getBoundingClientRect().height
    if (Math.abs(h1 - h0) > 1) spring(card, [{ height: h0 + 'px' }, { height: h1 + 'px' }])
  }

  tools.forEach(t => {
    const k = t.dataset.k as ToolKey
    t.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return
      clearTimeout(tOut); clearTimeout(tIn)
      tIn = window.setTimeout(() => setTool(k), 90)
    })
    t.addEventListener('click', () => { clearTimeout(tIn); setTool(active === k ? null : k) })
    t.addEventListener('focus', () => setTool(k))
  })
  card.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(tIn)
    tOut = window.setTimeout(() => setTool(null), 260)
  })
  // touch: a tap anywhere outside the card closes the square
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && active && !card.contains(e.target as Node)) setTool(null) })
  card.addEventListener('pointerenter', () => clearTimeout(tOut))
}
