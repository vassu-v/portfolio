// Interface sounds, on by default: browsers keep audio silent until the visitor's first click or tap,
// so nothing ever plays on its own, and nothing plays on scroll or hover. The speaker button in the
// header (#sound) mutes them; that choice is remembered.
// The cues are synthesised with Web Audio (no files): filtered noise for the tactile part, short
// sine partials for the tone, each with a fast attack and an exponential tail, and a little random
// pitch so a repeated click never sounds identical.
//   tick    a button press          toggle  the theme switch (higher going light, lower going dark)
//   open    a menu/panel opening    close   the same, closing
//   whoosh  leaving for another page          chime   the email copied
import { STORAGE } from '../data/site'

type Cue = 'tick' | 'toggle' | 'open' | 'close' | 'whoosh' | 'chime'
let ctx: AudioContext | null = null, out: GainNode | null = null, noise: AudioBuffer | null = null
let on = false, lastTick = 0

const KEY = STORAGE.sound
const jitter = (f: number, amt = .04) => f * (1 + (Math.random() * 2 - 1) * amt)

function audio(): AudioContext | null {
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  out = ctx.createGain(); out.gain.value = .32
  // a touch of compression keeps the loudest cue from poking out
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4
  out.connect(comp).connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate)
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ctx
}

/** gain envelope: silent -> peak in `a` s -> exponential fall over `r` s */
function env(c: AudioContext, t: number, peak: number, a: number, r: number): GainNode {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + r)
  g.connect(out!)
  return g
}
function burst(c: AudioContext, t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, g: GainNode): void {
  const src = c.createBufferSource(); src.buffer = noise
  const f = c.createBiquadFilter(); f.type = type; f.Q.value = q
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur)
  src.connect(f).connect(g); src.start(t, Math.random() * .3); src.stop(t + dur + .02)
}
function tone(c: AudioContext, t: number, freq: number, dur: number, g: GainNode, type: OscillatorType = 'sine'): void {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t)
  o.connect(g); o.start(t); o.stop(t + dur + .02)
}

const CUES: Record<Cue, (c: AudioContext, t: number, arg?: number) => void> = {
  // a soft key: a narrow click of noise on top of a short, damped knock
  tick: (c, t) => {
    burst(c, t, .03, 'bandpass', jitter(3200), 1800, 1.4, env(c, t, .5, .002, .03))
    tone(c, t, jitter(520), .05, env(c, t, .18, .002, .05), 'triangle')
  },
  // two clicks a beat apart, like a real switch; pitched by direction
  toggle: (c, t, up = 1) => {
    const f = up ? 1.25 : .8
    burst(c, t, .025, 'bandpass', 2600 * f, 1600 * f, 1.6, env(c, t, .45, .002, .025))
    burst(c, t + .055, .03, 'bandpass', 3400 * f, 2000 * f, 1.6, env(c, t + .055, .35, .002, .03))
    tone(c, t + .055, jitter(440 * f), .07, env(c, t + .055, .12, .003, .07), 'triangle')
  },
  // airy swish, rising for open, falling for close
  open: (c, t) => burst(c, t, .16, 'bandpass', 700, 2600, .9, env(c, t, .22, .03, .14)),
  close: (c, t) => burst(c, t, .14, 'bandpass', 2400, 650, .9, env(c, t, .2, .02, .13)),
  // a longer breath of low-passed air
  whoosh: (c, t) => burst(c, t, .38, 'lowpass', 400, 3200, .7, env(c, t, .26, .12, .28)),
  // two soft bell partials, a fifth apart, the second a hair later
  chime: (c, t) => {
    const f = jitter(1318.5, .01)
    tone(c, t, f, .55, env(c, t, .16, .006, .55))
    tone(c, t, f * 2.76, .3, env(c, t, .04, .004, .3))
    tone(c, t + .07, f * 1.5, .6, env(c, t + .07, .12, .006, .6))
  },
}

export function play(cue: Cue, arg?: number): void {
  if (!on) return
  const c = audio(); if (!c) return
  if (c.state === 'suspended') void c.resume()
  const now = performance.now()
  if (cue === 'tick') { if (now - lastTick < 60) return; lastTick = now }
  CUES[cue](c, c.currentTime + .005, arg)
}

const reflect = (btn: HTMLElement) => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); btn.dataset.cur = on ? 'sound off' : 'sound on' }

/** Wire #sound and the press sounds. Call once per page. */
export function initSound(): void {
  try { on = localStorage.getItem(KEY) !== '0' } catch { on = true }
  const btn = document.getElementById('sound')
  if (btn) {
    reflect(btn)
    btn.addEventListener('click', () => {
      on = !on
      try { localStorage.setItem(KEY, on ? '1' : '0') } catch {}
      reflect(btn)
      if (on) { audio(); play('toggle', 1) }
    })
  }
  if (!on && !btn) return
  // the page was opened with sound on: the context may only start inside a gesture
  addEventListener('pointerdown', () => { if (on) void audio()?.resume() }, { once: true, capture: true })
  // presses: buttons and pill links, not plain text links and not the switches that have their own cue
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return
    const el = (e.target as Element).closest?.('.btn,.hp,.pill button,.pill a,.seg button,.tool,.fbox,[data-hire]')
    if (el && !el.matches('#sound,#theme')) play('tick')
  })
  // read the theme before the click flips it: going light sounds higher
  document.getElementById('theme')?.addEventListener('pointerdown', () => play('toggle', document.documentElement.dataset.theme === 'light' ? 0 : 1))
}
