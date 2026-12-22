// /hire/brief/ (pages/hire/brief.astro). One question at a time; each answer flies into the letter, lands
// with a note and sends a wave through the grid. Every question is a step in the browser's history.
// The draft lives in sessionStorage, so a refresh loses nothing. If sending fails, the text stays and
// can go by email or be copied.
import { play } from '../sound'
import { toast } from '../toast'
import { EASE, SPRING, prefersReducedMotion, wait } from '../motion'
import { wave } from '../crt'
import { EMAIL } from '../../data/site'

interface Draft { id: string; step: number; max: number; kind: string; need: string; when: string; budget: string; currency: string; name: string; company: string; email: string }
interface Turnstile { render(el: HTMLElement, o: Record<string, unknown>): string; reset(id: string): void }

const KEY = 'v4.brief', REVIEW = 4, SENT = 5
/** how each answer reads inside the letter: [before, answer, after] */
const KIND: Record<string, [string, string, string]> = {
  ai: ['I need ', 'an AI agent or automation', '.'], tool: ['I need ', 'an internal tool or web app', '.'], web: ['I need ', 'a landing page or UI', '.'],
  video: ['I need ', 'a video', '.'], unsure: ['I need something built, but I’m ', 'not sure yet', ' what.'],
}
const WHEN: Record<string, [string, string, string]> = { soon: ['I need it ', 'this month', ''], months: ['I need it ', 'in one to three months', ''], open: ['There’s ', 'no rush', ''], '': ['I ', 'haven’t decided when', ''] }
/** the second question depends on the first answer: [question, example, how the letter leads into it] */
const ASK: Record<string, [string, string, string]> = {
  ai: ['What should it take off your hands?', 'Sorting support emails and drafting the replies', 'I want this off my hands: '],
  tool: ['Who will use it, and for what?', 'Our sales team, to track quotes in one place', 'Who it’s for: '],
  web: ['What is the page for?', 'Launching our app and collecting sign-ups', 'What it’s for: '],
  video: ['What is the video about?', 'A 30-second ad for our new product', 'What it’s about: '],
  unsure: ['That’s fine. What’s the problem?', 'We copy orders into a spreadsheet by hand every day', 'The problem: '],
}
const TYPOS: Record<string, string> = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com' }
/** the same rule as worker/enquiry.js, so the server never refuses what the page let through */
const MAIL = /^(?!.*\.\.)(?!\.)[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i
const OUT = 'cubic-bezier(.5,0,.75,0)', IN = 'cubic-bezier(.16,1,.3,1)'

const SIGN: Record<string, string> = { USD: '$', INR: '₹', GBP: '£' }
/** what was typed or pasted -> whole units, digits only. "40k" is 40000, "1.5 lakh" is 150000, cents are dropped */
const digits = (s: string): string => {
  const times = /lakh|lac/i.test(s) ? 1e5 : /\d\s*k/i.test(s) ? 1e3 : 1, [whole = '', part = ''] = s.replace(/[^\d.]/g, '').split('.')
  return (times > 1 ? String(Math.round(Number(`${whole || 0}.${part || 0}`) * times)) : whole).replace(/^0+/, '').slice(0, 9)
}
const group = (n: string, cur: string) => (n ? Number(n).toLocaleString(cur === 'INR' ? 'en-IN' : 'en-US') : '')

const fresh = (): Draft => ({ id: crypto.randomUUID(), step: 0, max: 0, kind: '', need: '', when: '', budget: '', currency: 'USD', name: '', company: '', email: '' })

export function initBrief(): void {
  const root = document.getElementById('brief') as HTMLFormElement | null
  if (!root) return
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const need = $<HTMLTextAreaElement>('bfNeed'), budget = $<HTMLInputElement>('bfBudget'), name = $<HTMLInputElement>('bfName'), company = $<HTMLInputElement>('bfCompany'), cur = $<HTMLSelectElement>('bfCur'), email = $<HTMLInputElement>('bfEmail')
  const send = $<HTMLButtonElement>('bfSend'), fix = $<HTMLButtonElement>('bfFix'), bar = $('bfBar'), letter = $('letter')
  const steps = [...root.querySelectorAll<HTMLElement>('[data-step]')], lines = [...root.querySelectorAll<HTMLElement>('[data-line]')]
  const calm = prefersReducedMotion(), touch = matchMedia('(hover: none)').matches

  let d = fresh(), busy = false, moving = false, editing = false
  try { const s = JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); if (s?.id && s.step < SENT) d = { ...d, ...s } } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(d)) } catch {} }
  const read = () => { d.need = need.value.trim(); d.budget = digits(budget.value); d.currency = cur.value; d.name = name.value.trim(); d.company = company.value.trim(); d.email = email.value.trim(); save() }
  const complete = () => !!(d.kind && d.need.length >= 10 && d.name && MAIL.test(d.email))

  const money = () => SIGN[d.currency]! + group(d.budget, d.currency)

  /* ---------- the letter ---------- */
  const has = (i: number) => d.max > i && [!!d.kind, d.need.length >= 10, true, !!d.name && MAIL.test(d.email)][i]!
  const edit = (i: number) => lines[i]!.querySelector('button')!
  function write(): void {
    const put = (i: number, parts: string[]) => {
      const spans = lines[i]!.querySelectorAll('span'), b = edit(i)
      if (spans[0]) spans[0].textContent = parts[0]!
      b.textContent = parts[1]!
      if (spans[1]) spans[1].textContent = parts[2] ?? ''
      b.setAttribute('aria-label', `Change: ${parts[1]}`)
    }
    if (d.kind) put(0, KIND[d.kind]!)
    put(1, [(ASK[d.kind] ?? ASK.unsure!)[2], d.need])
    const w = WHEN[d.when]!
    put(2, [w[0], w[1], d.budget ? `, and my budget is ${money()}.` : '.'])
    put(3, ['', d.email])
    lines.forEach((p, i) => { p.hidden = !has(i); p.classList.toggle('on', i === d.step) })
    $('outName').hidden = !has(3); $('outName').textContent = d.company ? `${d.name}, ${d.company}` : d.name
  }
  const asText = () => {
    const w = WHEN[d.when]!
    return `Project brief\n\nFrom: ${d.name}${d.company ? `, ${d.company}` : ''}, ${d.email}\nWhat: ${KIND[d.kind]?.[1] ?? ''}\nWhen: ${w[1]}${d.budget ? `\nBudget: ${money()}` : ''}\n\n${d.need}`
  }

  /* ---------- motion ---------- */
  const centre = (r: DOMRect): [number, number] => [r.left + r.width / 2, r.top + r.height / 2]
  /** the answer has arrived: its line is drawn, a note plays, the grid feels it */
  function land(i: number, target: HTMLElement): void {
    target.classList.remove('wet')
    play('land', i)
    if (touch) navigator.vibrate?.(8)
    if (!calm) wave(...centre(target.getBoundingClientRect()))
  }
  /** `text` leaves the spot it was picked or typed at and flies to its place in the letter, in an arc */
  async function fly(from: DOMRect, size: number, pill: boolean, i: number): Promise<void> {
    const to = edit(i), text = to.textContent!
    if (calm || text.length > 60) { // a long description rises into place as a block
      if (!calm) { await wait(170); play('fly', 0); to.animate({ opacity: [0, 1], transform: ['translateY(40px)', 'none'] }, { duration: 620, easing: IN }); lines[i]!.animate({ opacity: [0, 1], transform: [`translateY(${Math.min(160, from.top - lines[i]!.getBoundingClientRect().top)}px)`, 'none'] }, { duration: 760, easing: IN }); await wait(420) }
      land(i, to); return
    }
    to.classList.add('wet')
    const r = to.getBoundingClientRect(), px = parseFloat(getComputedStyle(to).fontSize), k = size / px
    const el = Object.assign(document.createElement('div'), { className: 'bf-fly', textContent: text })
    el.style.fontSize = `${px}px`
    if (pill) { const bg = document.createElement('i'); el.append(bg); bg.animate({ opacity: [1, 1, 0], transform: ['none', 'none', 'scale(.7,.4)'] }, { duration: 520, easing: 'ease-in', fill: 'forwards' }); el.animate({ color: [getComputedStyle(document.documentElement).getPropertyValue('--green-ink'), getComputedStyle(document.documentElement).getPropertyValue('--text')] }, { duration: 460, fill: 'forwards' }) }
    document.body.append(el)
    const h = el.offsetHeight, sy = scrollY, x0 = from.left, y0 = from.top + sy + from.height / 2 - h * k / 2, y1 = r.top + sy + r.height / 2 - h / 2
    const lift = Math.min(70, Math.abs(y0 - y1) * .35), pts = 24, path: Keyframe[] = []
    for (let n = 0; n <= pts; n++) { const t = n / pts, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * lift, s = k + (1 - k) * t; path.push({ transform: `translate(${x0 + (r.left - x0) * t}px,${y}px) scale(${s}) rotate(${Math.sin(t * Math.PI) * -2.5}deg)` }) }
    play('fly', (r.left - x0) / innerWidth)
    await el.animate(path, { duration: 620, easing: 'cubic-bezier(.55,0,.2,1)' }).finished.catch(() => {})
    land(i, to); el.remove()
    if (!calm) to.animate({ transform: ['scale(1.04)', 'none'] }, { duration: SPRING.duration, easing: EASE })
  }

  /** one word at a time, up from behind a line */
  function split(h: HTMLElement, text = h.textContent!): HTMLElement[] {
    h.setAttribute('aria-label', text)
    h.replaceChildren(...text.trim().split(/\s+/).flatMap((w, i) => {
      const m = document.createElement('span'), s = document.createElement('span')
      m.className = 'm'; m.setAttribute('aria-hidden', 'true'); s.textContent = w; m.append(s)
      return i ? [' ', m] : [m]
    }))
    return [...h.querySelectorAll<HTMLElement>('.m > span')]
  }
  function leave(s: HTMLElement, dir: number, keep?: Element): void {
    if (calm) { s.hidden = true; return }
    // held where it was on screen, whatever the letter above it does
    const r = s.getBoundingClientRect()
    s.classList.add('out'); s.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px`
    s.querySelectorAll('.m > span').forEach((w, i) => w.animate({ transform: ['none', `translateY(${-115 * dir}%)`] }, { duration: 210, delay: i * 12, easing: OUT, fill: 'forwards' }))
    const rest = [...s.querySelectorAll('p.bf-h,.bf-o button,.bf-w,.bf-f > span,.bf-f > label,.bf-n > *,.bf-ts,.bf-e,.bf-left')]
    rest.forEach((x, i) => x.animate(x === keep ? { opacity: [1, 0] } : { opacity: [1, 0], transform: ['none', `translateY(${x.matches('.bf-o button') ? 26 : 14}px) scale(.94)`] }, { duration: x === keep ? 1 : 200, delay: x === keep ? 0 : Math.min(i, 7) * 14, easing: OUT, fill: 'forwards' }))
    setTimeout(() => { if (!s.classList.contains('out')) return; s.hidden = true; s.classList.remove('out'); s.style.cssText = ''; s.getAnimations({ subtree: true }).forEach(a => a.cancel()) }, 520)
  }
  function enter(s: HTMLElement, dir: number, delay: number): void {
    const words = split(s.querySelector('h1')!, s.querySelector('h1')!.getAttribute('aria-label') ?? undefined)
    if (calm) return
    words.forEach((w, i) => w.animate({ transform: [`translateY(${115 * dir}%) rotate(${4 * dir}deg)`, 'none'] }, { duration: 820, delay: delay + i * 55, easing: IN, fill: 'backwards' }))
    const from = delay + Math.min(words.length, 7) * 40 + 90
    const chips = [...s.querySelectorAll('.bf-o button')]
    chips.forEach((c, i) => {
      c.animate({ opacity: [0, 1], transform: ['translateY(34px) scale(.8)', 'none'] }, { duration: SPRING.duration, delay: from + i * 60, easing: EASE, fill: 'backwards' })
      setTimeout(() => { if (d.step === Number(s.dataset.step)) play('pop', i) }, from + i * 60 + 70)
    })
    s.querySelectorAll('.bf-w').forEach((w, i) => {
      w.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0 -2% 0 0)'] }, { duration: 900, delay: from + chips.length * 40 + i * 110, easing: IN, fill: 'backwards' })
    })
    s.querySelectorAll('p.bf-h,.bf-f > span,.bf-f > label,.bf-n > *,.bf-ts,.bf-s').forEach((x, i) => x.animate({ opacity: [0, 1], transform: ['translateY(16px)', 'none'] }, { duration: 620, delay: from + 160 + i * 60, easing: IN, fill: 'backwards' }))
  }

  /* ---------- moving between questions ---------- */
  const err = (id: string, text: string, field?: HTMLElement) => { $(id).textContent = text; field?.setAttribute('aria-invalid', String(!!text)); if (text) play('no') }
  const clearErr = () => { err('bfNeedE', '', need); err('bfNameE', '', name); err('bfEmailE', '', email); err('bfSendE', '') }
  const whenUi = () => {
    root!.querySelectorAll<HTMLElement>('[data-when]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.when === d.when)))
    $('bfWhenGo').textContent = d.when || budget.value.trim() ? 'Continue' : 'Skip'
  }
  function show(step: number, opt: { dir?: number; delay?: number; keep?: Element; first?: boolean } = {}): void {
    const { dir = 1, delay = 160 } = opt, was = steps[d.step]!
    if (!opt.first && was !== steps[step] && !was.classList.contains('out')) leave(was, dir, opt.keep)
    d.step = step; d.max = Math.max(d.max, step); save(); clearErr(); write()
    const [q, eg] = ASK[d.kind] ?? ASK.unsure!
    if (step === 1) { $('bfAsk').textContent = q; $('bfAsk').removeAttribute('aria-label'); need.placeholder = eg } // not while it is leaving
    root!.dataset.at = String(step)
    root!.querySelectorAll<HTMLElement>('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === d.kind)))
    whenUi()
    letter.hidden = step === SENT
    bar.setAttribute('aria-valuenow', String(Math.min(step + 1, 4)))
    ;(bar.firstElementChild as HTMLElement).style.transform = `scaleX(${step >= SENT ? 0 : step / 4})`
    const s = steps[step]!
    s.classList.remove('out'); s.style.cssText = ''; s.hidden = false
    s.getAnimations({ subtree: true }).forEach(a => a.cancel())
    enter(s, dir, opt.first ? 80 : delay)
    if (!opt.first) {
      // typing questions put the caret in the field; the others hand focus to the question itself
      ;((step === 1 ? need : step === 3 ? (d.name ? email : name) : s.querySelector('h1')!) as HTMLElement).focus({ preventScroll: true })
      if (step === SENT) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
      else setTimeout(() => { const b = s.getBoundingClientRect(); if (b.bottom > innerHeight - 24) scrollBy({ top: Math.min(b.bottom - innerHeight + 40, b.top - 90), behavior: calm ? 'auto' : 'smooth' }) }, 60)
    }
    if (step >= 2 && step <= REVIEW) void guard()
  }
  /** straight on, or back to the finished letter when one line was being changed */
  function next(from?: { rect: DOMRect; size: number; pill: boolean; keep?: Element }): void {
    const i = d.step, to = editing && complete() ? REVIEW : i + 1, wasThere = !lines[i]!.hidden
    editing = false
    history.pushState({ step: to, ours: true }, '')
    show(to, { delay: from ? 260 : 120, keep: from?.keep })
    // the words around the answer come in once the old question is out of their way
    if (!calm && !wasThere) lines[i]!.animate({ opacity: [0, 0, 1] }, { duration: 420, fill: 'backwards' })
    if (from) void fly(from.rect, from.size, from.pill, i); else land(i, edit(i))
  }
  const fontOf = (el: Element) => parseFloat(getComputedStyle(el).fontSize)
  /** where the text itself sits, not its field or button */
  const textRect = (el: HTMLElement, field = false): DOMRect => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), l = parseFloat(cs.paddingLeft)
    return new DOMRect(r.left + l, r.top, field ? r.width : r.width - l * 2, field ? parseFloat(cs.lineHeight) + parseFloat(cs.paddingTop) * 2 : r.height)
  }

  root.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach(b => b.addEventListener('click', async () => {
    if (moving) return
    moving = true; play('pick'); d.kind = b.dataset.kind!
    root.querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
    if (!calm) b.animate({ transform: ['none', 'scale(.93)', 'none'] }, { duration: 220, easing: 'ease-out' })
    await wait(calm ? 0 : 190)
    moving = false
    next({ rect: textRect(b), size: fontOf(b), pill: true, keep: b })
  }))
  root.querySelectorAll<HTMLButtonElement>('[data-when]').forEach(b => b.addEventListener('click', () => {
    play('pick'); d.when = d.when === b.dataset.when ? '' : b.dataset.when!; save(); whenUi()
    if (!calm) b.animate({ transform: ['none', 'scale(.93)', 'none'] }, { duration: 220, easing: 'ease-out' })
  }))
  // With the phone's keyboard up, half the screen is gone. The browser brings the field into view but not the
  // button under it, so do both; when they don't fit, the field wins.
  const view = window.visualViewport
  if (view && matchMedia('(pointer: coarse)').matches) {
    let tall = view.height, wide = view.width, timer = 0
    const show = () => {
      const el = document.activeElement
      if (!(el instanceof HTMLElement) || !el.matches('textarea,input') || !root!.contains(el)) return
      const box = (el.closest('.bf-f') ?? el).getBoundingClientRect(), go = steps[d.step]!.querySelector('.bf-n')!.getBoundingClientRect()
      const top = view.offsetTop + 92, by = Math.min(go.bottom - (view.offsetTop + view.height - 14), box.top - top)
      if (by > 4 || box.top < top) scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' })
    }
    const soon = () => { clearTimeout(timer); timer = window.setTimeout(() => {
      if (view.width !== wide) { wide = view.width; tall = view.height } // turned on its side
      tall = Math.max(tall, view.height)
      if (view.height < tall * .8) show()
    }, 140) }
    view.addEventListener('resize', soon)
    root.addEventListener('focusin', soon)
  }
  const grow = () => { if (!CSS.supports('field-sizing', 'content')) { need.style.height = 'auto'; need.style.height = `${need.scrollHeight}px` } }
  // numbers only, grouped as you type, with the caret kept after the same digit
  budget.addEventListener('input', () => {
    const raw = budget.value, before = raw.slice(0, budget.selectionStart ?? raw.length).replace(/\D/g, '').length, end = (budget.selectionStart ?? raw.length) >= raw.length
    // a half-typed "4000.5" keeps its tail until the field is left, or the cents would join the number
    const tail = /lakh|lac|\d\s*k/i.test(raw) ? '' : /\.\d{0,2}/.exec(raw)?.[0] ?? ''
    const out = group(digits(raw), cur.value) + tail
    budget.value = out
    let at = 0, n = 0; while (at < out.length && n < before) { if (/\d/.test(out[at]!)) n++; at++ }
    if (end) at = out.length
    budget.setSelectionRange(at, at)
  })
  budget.addEventListener('blur', () => { budget.value = group(digits(budget.value), cur.value) })
  cur.addEventListener('change', () => { play('pick'); $('bfSign').textContent = SIGN[cur.value]!; budget.value = group(digits(budget.value), cur.value); read(); if (!calm) $('bfSign').animate({ transform: ['translateY(60%)', 'none'], opacity: [0, 1] }, { duration: 420, easing: IN }) })
  for (const f of [need, budget, name, company, email]) f.addEventListener('input', e => {
    play('key', (e as InputEvent).inputType?.startsWith('delete') ? 1 : 0)
    read(); if (f.getAttribute('aria-invalid') === 'true') clearErr()
  })
  budget.addEventListener('input', whenUi)
  need.addEventListener('input', () => { grow(); const left = need.maxLength - need.value.length; $('bfLeft').textContent = left < 200 ? `${left} characters left` : '' })
  need.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); root.requestSubmit() } })
  email.addEventListener('blur', () => {
    const [who, host] = email.value.trim().split('@'), good = TYPOS[(host ?? '').toLowerCase()]
    fix.hidden = !good
    if (good) { fix.textContent = `Did you mean ${who}@${good}?`; fix.onclick = () => { email.value = `${who}@${good}`; read(); fix.hidden = true; play('pick'); email.focus() } }
  })
  const goBack = () => { if (busy || moving) return; read(); editing = false; play('back'); if (history.state?.ours) history.back(); else show(d.step - 1, { dir: -1 }) }
  root.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', goBack))
  lines.forEach((_, i) => edit(i).addEventListener('click', () => {
    if (busy || moving || i === d.step) return
    read(); editing = complete(); play('back')
    const dir = i < d.step ? -1 : 1
    history.pushState({ step: i, ours: true }, ''); show(i, { dir })
  }))
  addEventListener('popstate', () => {
    if (d.step >= SENT) { location.href = '/hire/'; return }
    if (busy) return
    const to = Math.min(history.state?.step ?? 0, REVIEW)
    read(); editing = false; if (to !== d.step) show(to, { dir: to < d.step ? -1 : 1 })
  })

  root.addEventListener('submit', e => {
    e.preventDefault(); if (moving) return; read()
    if (d.step === 1) {
      if (d.need.length < 10) { err('bfNeedE', 'A sentence is enough, but I need a little more than that.', need); need.focus(); return }
      next({ rect: textRect(need, true), size: fontOf(need), pill: false })
    } else if (d.step === 2) {
      const b = root.querySelector<HTMLElement>('[data-when][aria-pressed="true"]')
      next(b ? { rect: textRect(b), size: fontOf(b), pill: true, keep: b } : undefined)
    } else if (d.step === 3) {
      const n = !d.name, m = !MAIL.test(d.email)
      err('bfNameE', n ? 'What should I call you?' : '', name); err('bfEmailE', m ? 'That email doesn’t look complete.' : '', email)
      if (n || m) { (n ? name : email).focus(); return }
      next({ rect: textRect(email, true), size: fontOf(email), pill: false })
    } else if (d.step === REVIEW) void submit()
  })

  /* ---------- Turnstile. It is a label, not a gate: a brief without a pass is still accepted, the server
     just announces it more slowly. The script loads while the third question is being answered. ---------- */
  let token = '', widget = '', box = false, nudged = false, loading: Promise<Turnstile> | null = null, off = false
  const api = () => loading ??= new Promise<Turnstile>((ok, no) => {
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true
    s.onload = () => { const t = (window as unknown as { turnstile?: Turnstile }).turnstile; t ? ok(t) : no(new Error('no turnstile')) }
    s.onerror = () => { s.remove(); loading = null; no(new Error('turnstile blocked')) }
    document.head.append(s)
  })
  async function guard(renew = false): Promise<void> {
    try {
      const t = await api()
      if (d.step !== REVIEW) return
      off = false
      if (widget) { if (renew || !token) { token = ''; box = false; t.reset(widget) } return }
      widget = t.render($('bfTs'), {
        sitekey: root!.dataset.key, action: 'enquiry', appearance: 'always', size: 'flexible',
        theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
        callback: (v: string) => { token = v; box = false; off = false; $('bfTs').hidden = false; if (nudged) err('bfSendE', '') },
        'expired-callback': () => { token = '' }, // a broken check is our problem, not the visitor's: its error box goes, and the brief is accepted without it
        'error-callback': () => { token = ''; off = true; box = false; $('bfTs').hidden = true; return true },
        'before-interactive-callback': () => { box = true }, 'after-interactive-callback': () => { box = false },
      })
    } catch { off = true }
  }

  /* ---------- sending ---------- */
  const fail = (text: string) => {
    err('bfSendE', text)
    $('bfAlt').hidden = false
    // long links are refused by many mail apps, and one Hindi letter takes nine characters in a link
    const all = Array.from(asText()), note = '\n\n[Cut short. The whole brief is copied: paste it here.]', s = encodeURIComponent('Project brief')
    let n = all.length
    while (encodeURIComponent(all.slice(0, n).join('')).length > 1600) n = Math.floor(n * .9)
    const body = encodeURIComponent(all.slice(0, n).join('') + (n < all.length ? note : ''))
    $<HTMLAnchorElement>('bfMail').href = touch ? `mailto:${EMAIL}?subject=${s}&body=${body}` : `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${s}&body=${body}`
  }
  const post = async (t: string): Promise<{ ok?: boolean; error?: string }> => {
    const r = await fetch('/api/enquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ id: d.id, kind: d.kind, need: d.need, when: d.when, budget: d.budget, currency: d.currency, name: d.name, company: d.company, email: d.email, website: $<HTMLInputElement>('bfWebsite').value, token: t }),
    })
    const j = await r.json() as { ok?: boolean; error?: string }
    return r.ok ? j : { error: j.error ?? 'failed' }
  }
  const working = (on: boolean) => { busy = on; send.setAttribute('aria-disabled', String(on)); send.textContent = on ? 'Sending' : 'Send it'; $('bfSay').textContent = on ? 'Sending your brief' : '' }
  const ASKTICK = 'There’s a small check above. Tick it, or press Send again to skip it.'
  async function submit(): Promise<void> {
    if (busy) return
    if (box && !token && !nudged) { nudged = true; err('bfSendE', ASKTICK); return }
    if (!navigator.onLine) { fail('You’re offline, so it wasn’t sent. Your brief is kept here: try again when you’re back.'); return }
    working(true); err('bfSendE', '')
    const slow = setTimeout(() => fail('Still sending. If you’d rather not wait, email it instead.'), 9000)
    try {
      for (let i = 0; !token && !off && !box && i < 80; i++) await wait(100)
      // the tick box can turn up while we wait: ask before going on without it
      if (box && !token && !nudged) { nudged = true; err('bfSendE', ASKTICK); return }
      const t = token; token = '' // a pass works once
      let r = await post(t)
      // an earlier try did arrive, with other words: this is a new brief, so give it its own number
      if (r.error === 'changed') { d.id = crypto.randomUUID(); save(); r = await post(t) }
      if (r.ok) { await done(); return }
      fail(r.error === 'limited' ? (t ? 'The form is very busy right now, so your brief wasn’t sent. Email it instead and it will reach me.' : 'The form is busy and the spam check didn’t run. Press Send once more, or email it instead.')
        : r.error === 'invalid' ? 'Something in the brief didn’t look right. Check the lines, or email it.'
        : 'It didn’t send. Your brief is still here: try again, or email it.')
    } catch { fail('It didn’t send. Your brief is still here: try again, or email it.') }
    finally { clearTimeout(slow); working(false); if (d.step === REVIEW && !box) void guard(true) }
  }
  /** only once the server has it: the letter is swept off the page, line by line */
  async function done(): Promise<void> {
    $('bfSent').textContent = `Thanks, ${d.name}. I’ll read it and reply to ${d.email}.`
    try { sessionStorage.removeItem(KEY) } catch {}
    if (!calm) {
      play('send'); leave(steps[REVIEW]!, 1); scrollTo({ top: 0, behavior: 'smooth' })
      const ps = [...letter.children].filter(p => !(p as HTMLElement).hidden)
      ps.forEach((p, i) => p.animate({ transform: ['none', `translate(${30 + i * 14}px,-${innerHeight * .9}px) rotate(${3 + i}deg)`], opacity: [1, 1, 0] }, { duration: 760, delay: i * 70, easing: 'cubic-bezier(.6,-.12,.8,.3)', fill: 'forwards' }))
      for (let i = 0; i < 3; i++) setTimeout(() => wave(innerWidth / 2, innerHeight + 40), i * 190)
      await wait(520 + ps.length * 60)
    }
    show(SENT, { delay: 60 })
    try { sessionStorage.removeItem(KEY) } catch {}
    play('sent')
    if (!calm) wave(innerWidth * .3, innerHeight * .4, 1.6)
  }
  $('bfMail').addEventListener('click', () => { void navigator.clipboard?.writeText(asText()).catch(() => {}) })
  $('bfCopy').addEventListener('click', () => { navigator.clipboard.writeText(`To: ${EMAIL}\n\n${asText()}`).then(() => { play('pick'); $('bfCopy').textContent = 'Copied'; setTimeout(() => { $('bfCopy').textContent = 'Copy the brief' }, 1500) }, () => toast('Copy didn’t work')) })

  /* ---------- start, or carry on where they were ---------- */
  if (/mac/i.test(navigator.platform)) $('bfMod').textContent = '⌘'
  if (!SIGN[d.currency]) d.currency = 'USD'
  cur.value = d.currency; $('bfSign').textContent = SIGN[d.currency]!; d.budget = digits(d.budget)
  need.value = d.need; budget.value = group(d.budget, d.currency); name.value = d.name; company.value = d.company ?? ''; email.value = d.email; grow()
  if (d.step === REVIEW && !complete()) d.step = 3
  steps.forEach((s, i) => { s.hidden = i !== d.step })
  history.replaceState({ ...history.state, step: d.step }, '')
  show(d.step, { first: true })
  if (!calm) [...letter.children].filter(p => !(p as HTMLElement).hidden).forEach((p, i) => p.animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 700, delay: i * 70, easing: IN, fill: 'backwards' }))
}
