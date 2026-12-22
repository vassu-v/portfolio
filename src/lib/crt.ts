// CRT phosphor field behind every page: a slow plasma of green squares that brightens near the
// pointer. Two renderers, kept exactly as the old site had them:
//  - initGridCrt (home): one canvas pixel per square, upscaled with image-rendering:pixelated and a
//    CSS grid (.crt-grid) drawing the gaps; ~8 fps.
//  - initFieldCrt (blog/projects): full-resolution canvas with fillRect squares; ~20 fps; with
//    `soft` (reading pages) it fades out as you scroll past the title.
// Both pause while the tab is hidden and redraw when the theme changes.
import { clamp } from './motion'

/* A wave through the grid: a ring of lit squares running out from (x, y). Works on both canvases. */
const waves: { x: number; y: number; at: number; power: number }[] = []
let wake: (() => void) | null = null
const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const LIFE = 1500
export const wave = (x: number, y: number, power = 1): void => {
  if (still) return
  if (waves.length > 4) waves.shift()
  waves.push({ x, y, at: performance.now(), power }); wake?.()
}
/** how strongly the running waves light the square at (px, py) */
function lit(px: number, py: number, now: number): number {
  let hit = 0
  for (const w of waves) {
    const age = (now - w.at) / LIFE; if (age < 0 || age > 1) continue
    const r = (1 - Math.pow(1 - age, 2)) * (700 + 400 * Math.min(1.4, w.power)), off = (Math.hypot(px - w.x, py - w.y) - r) / 80
    if (off > -2.2 && off < 1) hit += w.power * (off > 0 ? 1 - off : 1 + off / 2.2) * Math.pow(1 - age, 1.6)
  }
  return hit
}
const spent = (now: number) => { while (waves[0] && now - waves[0].at > LIFE) waves.shift() }

const seedField = () => new Float32Array(4096).map(() => Math.random())

export function initGridCrt(reduce: boolean): void {
  const cv = document.getElementById('crt') as HTMLCanvasElement | null
  const grid = document.querySelector<HTMLElement>('.crt-grid')
  const cx = cv?.getContext('2d')
  if (!cv || !grid || !cx) return
  let C = 36, cols = 0, rows = 0, img: ImageData | null = null, cmx = -1e4, cmy = -1e4, vis = !document.hidden, raf = 0
  const seed = seedField()
  const size = () => {
    C = innerWidth < 600 ? 26 : 36; cols = Math.ceil(innerWidth / C); rows = Math.ceil(innerHeight / C)
    cv.width = cols; cv.height = rows
    cv.style.width = cols * C + 'px'; cv.style.height = rows * C + 'px'
    grid.style.setProperty('--c', C + 'px'); img = cx.createImageData(cols, rows); draw(performance.now())
  }
  function draw(now: number) {
    if (!img) return
    const t = now / 1000, light = document.documentElement.dataset.theme === 'light'
    const [r, g, b] = light ? [34, 168, 78] : [57, 211, 83], maxA = light ? .3 : .22, sc = scrollY * .014, px = img.data, mx = cmx / C, my = cmy / C
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = x * .3, v = y * .3 + sc
      let f = Math.sin(u * 1.3 + t * .35) + Math.sin(v * 1.1 - t * .28) + Math.sin((u + v) * .7 + t * .22) + Math.sin(Math.hypot(u - 6, v - 4) * .9 - t * .5)
      f = Math.pow((f + 4) / 8, 3.2)
      const d = Math.hypot(x + .5 - mx, y + .5 - my) * C
      if (d < 160) f += (1 - d / 160) * .35
      f *= .82 + .18 * Math.sin(t * 3 + seed[(x * 31 + y * 17) & 4095]! * 20)
      const k = (y * cols + x) * 4, hit = waves.length ? lit((x + .5) * C, (y + .5) * C, now) : 0
      px[k] = r; px[k + 1] = g; px[k + 2] = b; px[k + 3] = Math.min(.8, (f < .05 ? 0 : Math.min(maxA, f * maxA * 1.4)) + hit * .6) * 255
    }
    cx!.putImageData(img, 0, 0)
  }
  // ~8 fps: wake up once per frame we actually draw (a timer, then a rAF to paint), instead of a
  // rAF every display frame that mostly does nothing; phones keep the main thread idle between draws
  let timer = 0
  function frame(now: number) {
    raf = 0
    if (!vis) return
    spent(now)
    draw(now)
    if (waves.length) raf = requestAnimationFrame(frame) // every frame while a wave runs
    else if (!reduce) timer = window.setTimeout(() => { timer = 0; raf = requestAnimationFrame(frame) }, 125)
  }
  const start = () => { if (!raf && !timer && vis) raf = requestAnimationFrame(frame) }
  wake = () => { if (timer) { clearTimeout(timer); timer = 0 } start() }
  addEventListener('resize', size); size()
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; start() })
  addEventListener('pointermove', e => { cmx = e.clientX; cmy = e.clientY; if (reduce) draw(performance.now()) }, { passive: true })
  new MutationObserver(() => draw(performance.now())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  start()
}

export function initFieldCrt(reduce: boolean): void {
  const cv = document.getElementById('crt') as HTMLCanvasElement | null
  const cx = cv?.getContext('2d')
  if (!cv || !cx) return
  const d = document.documentElement, soft = document.body.dataset.crt === 'soft'
  let W = 0, H = 0, cols = 0, rows = 0, CELL = 36, cmx = -1e4, cmy = -1e4, vis = !document.hidden, drawn = false
  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1); CELL = innerWidth < 600 ? 26 : 36; W = innerWidth; H = innerHeight
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL); drawn = false
  }
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', () => { vis = !document.hidden })
  addEventListener('pointermove', e => { cmx = e.clientX; cmy = e.clientY }, { passive: true })
  const seed = seedField()
  // reading pages: the field sits behind the title and dims away once you're reading
  const fade = () => (soft ? clamp(1 - scrollY / (innerHeight * .75), .0, 1) : 1)
  // ~20 fps on a timer (see initGridCrt), ~8 on phones, where a full-screen canvas costs the most and there
  // is no pointer to follow; hidden tabs just skip the draw
  // while a wave runs it draws every frame
  let timer = 0
  const next = () => { if (waves.length) requestAnimationFrame(frame); else timer = window.setTimeout(() => { timer = 0; requestAnimationFrame(frame) }, innerWidth < 600 ? 125 : 50) }
  wake = () => { if (timer) { clearTimeout(timer); timer = 0; requestAnimationFrame(frame) } }
  function frame(now: number) {
    next()
    spent(now)
    if (!vis || (reduce && drawn)) return
    const k = fade(); cv!.style.opacity = soft ? String(k * (d.dataset.theme === 'light' ? .55 : .9)) : ''
    if (soft && k <= .01) { if (drawn) { cx!.clearRect(0, 0, W, H); drawn = false } return }
    drawn = true
    const t = now / 1000, light = d.dataset.theme === 'light'
    cx!.clearRect(0, 0, W, H)
    const g = light ? '34,168,78' : '57,211,83', maxA = light ? .3 : .22, sc = scrollY * .008
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = x * .3, v = y * .3 + sc * 1.8
      let f = Math.sin(u * 1.3 + t * .35) + Math.sin(v * 1.1 - t * .28) + Math.sin((u + v) * .7 + t * .22) + Math.sin(Math.hypot(u - 6, v - 4) * .9 - t * .5)
      f = Math.pow((f + 4) / 8, 3.2)
      const px = x * CELL + CELL / 2, py = y * CELL + CELL / 2, dd = Math.hypot(px - cmx, py - cmy)
      if (dd < 160) f += (1 - dd / 160) * .35
      f *= .82 + .18 * Math.sin(t * 3 + seed[(x * 31 + y * 17) & 4095]! * 20)
      const hit = waves.length ? lit(px, py, now) : 0
      if (f < .05 && hit < .03) continue
      cx!.fillStyle = `rgba(${g},${Math.min(.8, Math.min(maxA, Math.max(0, f) * maxA * 1.4) + hit * .6)})`
      const grow = Math.min(2, hit * 3); cx!.fillRect(x * CELL + 2 - grow, y * CELL + 2 - grow, CELL - 4 + grow * 2, CELL - 4 + grow * 2)
    }
  }
  // decoration waits its turn: the first draw comes once the page has loaded and gone quiet
  const begin = () => ('requestIdleCallback' in window ? requestIdleCallback(() => requestAnimationFrame(frame), { timeout: 1500 }) : setTimeout(() => requestAnimationFrame(frame), 200))
  document.readyState === 'complete' ? begin() : addEventListener('load', begin, { once: true })
}
