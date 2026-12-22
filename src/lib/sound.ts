// Interface sounds, on by default: browsers keep audio silent until the visitor's first click or tap,
// so nothing ever plays on its own, and nothing plays on scroll or hover. The speaker button in the
// header (#sound) mutes them; that choice is remembered.
// The cues are synthesised with Web Audio (no files): filtered noise for the tactile part, short
// sine partials for the tone, each with a fast attack and an exponential tail, and a little random
// pitch so a repeated click never sounds identical.
//   tick    a button press          toggle  the theme switch (higher going light, lower going dark)
//   open    a menu/panel opening    close   the same, closing
//   whoosh  leaving for another page          chime   the email copied
// The project brief (/hire/brief/) has its own set, a little louder and with a small room around it. Its four
// landing notes spell D F# A C#, and "sent" resolves them:
//   pop  a choice appearing   pick  choosing   key  typing   fly  an answer in the air   land  it arriving
//   back  a step back         no    something is missing        send  the letter leaving  sent  it's there
// Presses (lib/feel.ts picks one per kind of thing, and the note from its place in the row):
//   go    the main button     pluck  other buttons    drop  the header    card  tiles and rows
//   glint a link that leaves the site                 link  a link in the text
import { STORAGE } from '../data/site'

export type Cue = 'tick' | 'toggle' | 'open' | 'close' | 'whoosh' | 'chime' | 'pop' | 'pick' | 'key' | 'fly' | 'land' | 'back' | 'no' | 'send' | 'sent' | 'go' | 'pluck' | 'drop' | 'card' | 'glint' | 'link'
let ctx: AudioContext | null = null, out: GainNode | null = null, noise: AudioBuffer | null = null, room: GainNode | null = null
let on = false, lastTick = 0, lastKey = 0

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

/** a small bright room: 1.4 s of decaying noise. The door is there at once, the room behind it is built a
 *  moment later, so a slow phone doesn't hold back the first press to calculate an echo. */
function space(c: AudioContext): GainNode {
  if (room) return room
  room = c.createGain(); room.gain.value = .5
  setTimeout(() => {
    const len = Math.round(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) { const x = 1 - i / len; d[i] = (Math.random() * 2 - 1) * x * x * x } }
    const conv = c.createConvolver(); conv.buffer = ir
    room!.connect(conv).connect(out!)
  }, 120)
  return room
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

/** a struck wooden bar with a soft body: the fundamental, a quick bright partial and the room */
function bar(c: AudioContext, t: number, f: number, peak: number, len: number): void {
  const g = env(c, t, peak, .004, len); g.connect(space(c)); tone(c, t, f, len, g)
  tone(c, t, f * 3.93, .09, env(c, t, peak * .3, .002, .09))
  tone(c, t, f / 2, len * .7, env(c, t, peak * .35, .006, len * .7), 'triangle')
}
const CHORD = [293.66, 369.99, 440, 554.37] // D F# A C#
/** D major without its two tense notes: any two of these sound right after each other */
const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99]
const note = (i = 0, octave = 1) => SCALE[((i % 8) + 8) % 8]! * octave * jitter(1, .004)
/** a sine that slides from one pitch to another while it dies away */
function slide(c: AudioContext, t: number, from: number, to: number, bend: number, len: number, g: GainNode, type: OscillatorType = 'sine'): void {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + bend)
  o.connect(g); o.start(t); o.stop(t + len + .03)
}

const CUES: Record<Cue, (c: AudioContext, t: number, arg?: number) => void> = {
  // a soft key: a narrow click of noise on top of a short, damped knock
  tick: (c, t) => {
    burst(c, t, .03, 'bandpass', jitter(3200), 1800, 1.4, env(c, t, .85, .002, .03))
    tone(c, t, jitter(520), .05, env(c, t, .32, .002, .05), 'triangle')
  },
  // two clicks a beat apart, like a real switch; pitched by direction
  toggle: (c, t, up = 1) => {
    const f = up ? 1.25 : .8
    burst(c, t, .025, 'bandpass', 2600 * f, 1600 * f, 1.6, env(c, t, .85, .002, .025))
    burst(c, t + .055, .03, 'bandpass', 3400 * f, 2000 * f, 1.6, env(c, t + .055, .7, .002, .03))
    tone(c, t + .055, jitter(440 * f), .07, env(c, t + .055, .3, .003, .07), 'triangle')
  },
  // airy swish, rising for open, falling for close
  open: (c, t) => burst(c, t, .16, 'bandpass', 700, 2600, .9, env(c, t, .6, .03, .14)),
  close: (c, t) => burst(c, t, .14, 'bandpass', 2400, 650, .9, env(c, t, .55, .02, .13)),
  // a longer breath of low-passed air
  whoosh: (c, t) => burst(c, t, .38, 'lowpass', 400, 3200, .7, env(c, t, .7, .12, .28)),
  // two soft bell partials, a fifth apart, the second a hair later
  chime: (c, t) => {
    const f = jitter(1318.5, .01)
    tone(c, t, f, .55, env(c, t, .32, .006, .55))
    tone(c, t, f * 2.76, .3, env(c, t, .04, .004, .3))
    tone(c, t + .07, f * 1.5, .6, env(c, t + .07, .24, .006, .6))
  },
  // a cork: the pitch falls fast, each choice a step higher than the last
  pop: (c, t, i = 0) => {
    const f = [587.33, 659.25, 739.99, 880, 987.77][i % 5]!, o = c.createOscillator(), g = env(c, t, 1.7, .003, .13)
    o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f, t + .035)
    o.connect(g); o.start(t); o.stop(t + .13); g.connect(space(c))
  },
  // a firm press with some wood in it
  pick: (c, t) => {
    burst(c, t, .035, 'bandpass', jitter(2400), 1200, 1.2, env(c, t, 2.6, .001, .04))
    const o = c.createOscillator(), g = env(c, t, 1.9, .002, .14); o.type = 'triangle'
    o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(165, t + .09); o.connect(g); o.start(t); o.stop(t + .16)
  },
  // a quiet keyboard; deleting sounds lower
  key: (c, t, del = 0) => {
    burst(c, t, .018, 'bandpass', jitter(del ? 1500 : 2900, .16), del ? 900 : 1900, 1.8, env(c, t, 1, .001, .022))
    tone(c, t, jitter(del ? 150 : 210, .1), .03, env(c, t, .36, .002, .035), 'triangle')
  },
  // air moving past, and across, in the direction the answer flies
  fly: (c, t, dx = 0) => {
    const pan = c.createStereoPanner(), g = c.createGain()
    pan.pan.setValueAtTime(Math.max(-1, Math.min(1, -dx)), t); pan.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, dx)), t + .6)
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.62, t + .3); g.gain.exponentialRampToValueAtTime(.0001, t + .62)
    g.connect(pan).connect(out!); g.connect(space(c))
    burst(c, t, .62, 'bandpass', 380, 2600, 1.1, g)
  },
  land: (c, t, i = 0) => { tone(c, t, 92, .12, env(c, t, .7, .003, .12)); bar(c, t, CHORD[i % 4]!, .62, .75) },
  back: (c, t) => { burst(c, t, .2, 'bandpass', 1900, 420, 1, env(c, t, .5, .02, .18)); tone(c, t + .05, 246.94, .12, env(c, t + .05, .28, .004, .12), 'triangle') },
  no: (c, t) => { tone(c, t, 220, .12, env(c, t, .5, .004, .12), 'triangle'); tone(c, t + .12, 174.61, .2, env(c, t + .12, .5, .004, .2), 'triangle') },
  // the letter goes: a breath, then a long rise
  send: (c, t) => {
    const g = env(c, t, .95, .5, .5); g.connect(space(c))
    burst(c, t, 1, 'bandpass', 260, 4200, .8, g)
    const o = c.createOscillator(), h = env(c, t, .2, .45, .4); o.frequency.setValueAtTime(146.83, t); o.frequency.exponentialRampToValueAtTime(587.33, t + .85); o.connect(h); o.start(t); o.stop(t + .95)
  },
  // the main button: a firm key, then two bars a fifth apart. The only press that sounds like a start.
  go: (c, t) => {
    burst(c, t, .03, 'bandpass', jitter(2200), 1100, 1.2, env(c, t, 1.6, .001, .03))
    bar(c, t, 293.66, .6, .3); bar(c, t + .07, 440, .62, .5)
  },
  // a plucked string: a scrape of noise that rings at the note
  pluck: (c, t, i = 0) => {
    const f = note(i), g = env(c, t, .95, .002, .26); g.connect(space(c))
    slide(c, t, f * 1.02, f, .03, .26, g, 'triangle'); burst(c, t, .05, 'bandpass', f * 4, f * 3, 9, env(c, t, 2.6, .001, .05))
    tone(c, t, f * 2, .12, env(c, t, .3, .002, .12))
  },
  // a drop of water: the pitch bends up as it closes
  drop: (c, t, i = 0) => {
    const f = note(i, 2), g = env(c, t, .9, .004, .15); g.connect(space(c))
    slide(c, t, f * .62, f * 1.12, .07, .15, g)
  },
  // a wooden tile set down on a table, with a note in it. Nothing important below 200 Hz: laptop and phone
  // speakers don't play that, and the press would seem silent
  card: (c, t, i = 0) => {
    const f = note(i)
    slide(c, t, 420, 210, .05, .1, env(c, t, 1.3, .001, .1), 'triangle'); burst(c, t, .03, 'lowpass', 2600, 900, .8, env(c, t, 1.6, .001, .03))
    const g = env(c, t + .012, .85, .003, .42); g.connect(space(c)); tone(c, t + .012, f, .42, g); tone(c, t + .012, f * 3.93, .07, env(c, t + .012, .22, .002, .07))
  },
  // glass, twice, going up: this one leaves the site
  glint: (c, t, i = 0) => {
    const f = note(i, 2)
    ;[f, f * 1.5].forEach((x, k) => { const s = t + k * .06, g = env(c, s, .5 + k * .1, .002, .34); g.connect(space(c)); tone(c, s, x, .34, g); tone(c, s, x * 2.76, .08, env(c, s, .16, .001, .08)) })
  },
  // a fingertip on paper, with a hint of a note
  link: (c, t, i = 0) => {
    burst(c, t, .022, 'bandpass', jitter(3400, .1), 1800, 1.3, env(c, t, 1.5, .001, .024))
    tone(c, t, note(i), .1, env(c, t, .6, .002, .1), 'triangle')
  },
  // the four notes again, quickly, and home
  sent: (c, t) => {
    ;[293.66, 369.99, 440, 554.37, 587.33, 739.99].forEach((f, i) => bar(c, t + i * .075, f, i > 3 ? .6 : .48, 1.1))
    tone(c, t + .38, 146.83, 1.2, env(c, t + .38, .5, .01, 1.2), 'triangle')
  },
}

export function play(cue: Cue, arg?: number): void {
  if (!on) return
  // phones stay silent until the first touch anyway, so don't build the sound engine while the page loads
  if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive && matchMedia('(pointer: coarse)').matches) return
  const c = audio(); if (!c) return
  // The browser takes a moment to wake its audio. A cue sent before that comes out clipped or not at all,
  // which used to swallow the first press on every page: wait for it, unless it takes too long to matter.
  if (c.state !== 'running') {
    const asked = performance.now()
    void c.resume().then(() => { if (performance.now() - asked < 700) CUES[cue](c, c.currentTime + .07, arg) }).catch(() => {})
    return
  }
  const now = performance.now()
  if (cue === 'tick') { if (now - lastTick < 60) return; lastTick = now }
  if (cue === 'key') { if (now - lastKey < 34) return; lastKey = now }
  // a context that has only just started can say it's running before it plays: give the first cue a head start
  CUES[cue](c, c.currentTime + (c.currentTime < .1 ? .07 : .005), arg)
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
  // wake it as soon as there is a sign of life, so it is ready before the first press
  const warm = () => { if (on && !ctx) { const c = audio(); if (c) { space(c); if (navigator.userActivation?.hasBeenActive ?? true) void c.resume().catch(() => {}) } } }
  addEventListener('pointermove', warm, { once: true, passive: true })
  addEventListener('keydown', warm, { once: true })
  addEventListener('touchstart', warm, { once: true, passive: true })
  if (!on && !btn) return
  // the page was opened with sound on: the context may only start inside a gesture
  addEventListener('pointerdown', () => { if (on) void audio()?.resume() }, { once: true, capture: true })
  // what each press sounds like: lib/feel.ts
  // read the theme before the click flips it: going light sounds higher
  document.getElementById('theme')?.addEventListener('pointerdown', () => play('toggle', document.documentElement.dataset.theme === 'light' ? 0 : 1))
}
