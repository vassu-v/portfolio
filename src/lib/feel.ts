// The feel of the site, shared by every page: what a press sounds like and the wave it sends through the
// grid behind (lib/crt.ts), headings that come up word by word, and a soft wave when a section arrives.
// Rules: sound only ever answers something you did, never a scroll or a hover; things that come in a
// row (experience branches, stack tiles, filters) climb in pitch; reduced motion keeps the sounds only.
// /hire/brief/ has its own, bigger version of this in lib/pages/brief.ts.
import { play } from './sound'
import { wave } from './crt'
import { isTyping } from './theme'

const nth = (el: Element, among: string) => Math.max(0, [...document.querySelectorAll(among)].indexOf(el))
/** where it sits among its neighbours of the same kind: that picks the note, so a row plays a little scale */
const spot = (el: Element): number => {
  const home = el.closest('li,article') ?? el
  return Math.max(0, [...(home.parentElement?.children ?? [])].filter(x => x.tagName === home.tagName).indexOf(home))
}
const away = (el: Element) => (el as HTMLAnchorElement).target === '_blank'
type Hit = (el: Element, x: number, y: number) => void
/** first match wins, from the most specific to the plainest */
const PRESS: [selector: string, hit: Hit][] = [
  ['#sound', () => {}], // speaks for itself (lib/sound.ts)
  ['#theme', (_, x, y) => wave(x, y, 2)],
  ['.hm button', (_, x, y) => { play('toggle', 1); wave(x, y, 1.4) }],
  ['.tool', (el, x, y) => { play('pop', nth(el, '.tool')); wave(x, y, .7) }],
  ['#experience [data-b]', (el, x, y) => { const b = [...new Set([...document.querySelectorAll<HTMLElement>('#experience [data-b]')].map(e => e.dataset.b))]; play('land', Math.max(0, b.indexOf((el as HTMLElement).dataset.b))); wave(x, y, .8) }],
  // buttons
  ['.btn.solid,.hp.solid,.hr-way.main,.hr-bk', (_, x, y) => { play('go'); wave(x, y, 1) }],
  ['.socials a,.fbox', (el, x, y) => { play('glint', nth(el, el.matches('.fbox') ? '.fbox' : '.socials a')); wave(x, y, .5) }],
  ['.btn,.hp,.hr-way,.more-lk,.cp,.mail', (el, x, y) => { play(away(el) ? 'glint' : 'pluck', spot(el) + 2); wave(x, y, .5) }],
  ['.pill a,.pill button,.hr-bar a', (el, x, y) => { play('drop', spot(el)); wave(x, y, .5) }],
  ['.seg button,.sf button', (el, x, y) => { play('pop', spot(el)); wave(x, y, .6) }],
  ['.vrows .vr', (el, x, y) => { play('land', nth(el, '.vrows .vr')); wave(x, y, .8) }],
  ['summary', (el, x, y) => { const d = el.parentElement as HTMLDetailsElement; play('pluck', spot(d) + (d.open ? 0 : 3)); play(d.open ? 'close' : 'open'); wave(x, y, .5) }],
  ['.hr-tile,[data-lb]', (el, x, y) => { play('card', nth(el, '.hr-tile,[data-lb]')); play('open'); wave(x, y, .8) }],
  // whole tiles and rows, then the small filter chips that can sit inside them
  ['button.chip,.chip button,.ctl button,button[data-stack]', (el, x, y) => { play('pop', spot(el)); wave(x, y, .5) }],
  ['.wk a,.rows .row,.case a,.sc,.pr a,.pr,.plist a,.hl-c.link,.hr-sv,.hr-shot,.pn a,.plink', (el, x, y) => { play('card', spot(el)); wave(x, y, .7) }],
  ['a[href]', el => play(away(el) ? 'glint' : 'link', spot(el))],
  ['button', el => play('pluck', spot(el))],
]

function press(target: Element, x: number, y: number): void {
  for (const [sel, hit] of PRESS) { const el = target.closest(sel); if (el) { hit(el, x, y); return } }
}

/** Split a plain heading into words that rise from behind their own line. Called by lib/reveal.ts. */
export function riseWords(el: HTMLElement): void {
  const h = el.matches('h1,h2') ? el : el.querySelector<HTMLElement>('h2')
  if (!h || h.childElementCount) return
  el.style.transition = 'none' // the words move now, not the whole heading
  h.replaceChildren(...h.textContent!.trim().split(/\s+/).flatMap((w, i) => {
    const m = document.createElement('span'), s = document.createElement('span')
    m.className = 'mw'; s.textContent = w; m.append(s)
    return i ? [' ', m] : [m]
  }))
  h.querySelectorAll('.mw > span').forEach((s, i) => s.animate({ transform: ['translateY(115%) rotate(5deg)', 'none'] }, { duration: 850, delay: 40 + Math.min(i, 12) * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }))
}

export function initFeel(reduce: boolean): void {
  // the brief answers for itself, and so do the player's controls
  const own = (t: Element) => { if (t.closest('#brief .btn')) play('pick'); return !!t.closest('#brief,dialog') }
  // a mouse press sounds on the way down; a finger only once it is a tap and not the start of a scroll
  // the thing under the finger can move or open before the click arrives, so the press belongs to what was touched
  let mouse = false, down: Element | null = null
  document.addEventListener('pointerdown', e => {
    mouse = e.pointerType === 'mouse'
    const t = down = e.target as Element
    if (mouse && e.button === 0 && !own(t)) press(t, e.clientX, e.clientY)
  })
  document.addEventListener('click', e => {
    const t = e.target as Element
    if (t.closest('#brief,dialog')) return
    const keyboard = e.detail === 0
    if (!mouse || keyboard) { const r = t.getBoundingClientRect(); press(keyboard || !down?.isConnected ? t : down, keyboard ? r.left + r.width / 2 : e.clientX, keyboard ? r.top + r.height / 2 : e.clientY) }
    // leaving for another page of the site: air, in the direction of the link. Links with an arrow have the orb.
    const a = t.closest<HTMLAnchorElement>('a[href]')
    if (a && a.origin === location.origin && a.target !== '_blank' && !a.querySelector('.arw')) play('fly', (e.clientX / innerWidth - .5) * 1.4)
  }, true)
  document.addEventListener('input', e => { const t = e.target as HTMLElement; if (isTyping(e) && !t.closest('#brief,dialog') && !t.matches('[type=range]')) play('key', (e as InputEvent).inputType?.startsWith('delete') ? 1 : 0) })
  if (reduce) return

  // sections: a soft wave from the heading the first time you get there. Not on phones, where the
  // full-size canvas of the inner pages is the most expensive thing on them.
  const small = innerWidth < 600, home = document.body.querySelector('.crt-grid') !== null
  if (small && !home) return
  let last = 0
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return
    io.unobserve(e.target)
    if (scrollY < 40 || performance.now() - last < 700) return // what is there on arrival stays calm
    last = performance.now()
    const r = e.boundingClientRect
    wave(r.left + 40, r.top + r.height / 2, .5)
  }), { rootMargin: '0px 0px -25% 0px' })
  document.querySelectorAll('.sec-h,.hr-gh,.hr-end,.more h2,.hire-end').forEach(el => io.observe(el))
}
