// The project brief on /hire/ (components/hire/Enquiry.astro). One question at a time; answers land on
// the brief beside it and any line can be clicked to change it. The draft lives in sessionStorage, so
// closing the sheet loses nothing. Cloudflare Turnstile loads only when the brief is ready to send.
// If sending fails, the text stays and can go by email or be copied.
import { play } from '../sound'
import { toast } from '../toast'
import { EMAIL } from '../../data/site'

interface Draft { id: string; step: number; kind: string; need: string; when: string; budget: string; name: string; email: string }
interface Turnstile { render(el: HTMLElement, o: Record<string, unknown>): string; reset(id: string): void; remove(id: string): void }

const KEY = 'v4.brief', HASH = '#brief', REVIEW = 4, SENT = 5
const KIND: Record<string, string> = { ai: 'An AI agent or automation', tool: 'An internal tool or web app', web: 'A landing page or UI', video: 'A video', unsure: 'Not sure yet' }
const WHEN: Record<string, string> = { soon: 'This month', months: 'In one to three months', open: 'No rush' }
/** the second question depends on the first answer: [question, example] */
const ASK: Record<string, [string, string]> = {
  ai: ['What should it take off your hands?', 'Sorting support emails and drafting the replies'],
  tool: ['Who will use it, and for what?', 'Our sales team, to track quotes in one place'],
  web: ['What is the page for?', 'Launching our app and collecting sign-ups'],
  video: ['What is the video about?', 'A 30-second ad for our new product'],
  unsure: ['That’s fine. What’s the problem?', 'We copy orders into a spreadsheet by hand every day'],
}
const TYPOS: Record<string, string> = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com' }
/** the same rule as worker/enquiry.js, so the server never refuses what the page let through */
const MAIL = /^(?!.*\.\.)(?!\.)[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i

const fresh = (): Draft => ({ id: crypto.randomUUID(), step: 0, kind: '', need: '', when: '', budget: '', name: '', email: '' })
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

export function initEnquiry(): void {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const dlg = document.getElementById('enq') as HTMLDialogElement | null
  if (!dlg) return
  const need = $<HTMLTextAreaElement>('enqNeed'), budget = $<HTMLInputElement>('enqBudget'), name = $<HTMLInputElement>('enqName'), email = $<HTMLInputElement>('enqEmail')
  const back = $<HTMLButtonElement>('enqBack'), send = $<HTMLButtonElement>('enqSend'), fix = $<HTMLButtonElement>('enqFix'), prog = $('enqProg')
  const steps = [...dlg.querySelectorAll<HTMLElement>('[data-step]')], lines = [...dlg.querySelectorAll<HTMLButtonElement>('[data-line]')]
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none)')

  let d = fresh(), busy = false, moving = false
  try { const s = JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); if (s?.id) d = { ...d, ...s } } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(d)) } catch {} }
  const read = () => { d.need = need.value.trim(); d.budget = budget.value.trim(); d.name = name.value.trim(); d.email = email.value.trim(); save() }

  /* ---------- the brief ---------- */
  const value = (i: number) => [KIND[d.kind] ?? '', d.need, [WHEN[d.when], d.budget && `Budget: ${d.budget}`].filter(Boolean).join('. '), d.name && d.email ? `${d.name}, ${d.email}` : ''][i]!
  // the words come last, so a cut-off copy still says who is writing
  const asText = () => `Project brief\n\nFrom: ${d.name}, ${d.email}\nWhat: ${value(0)}\nWhen: ${value(2) || 'Not said'}\n\n${d.need}`
  const paint = () => lines.forEach((b, i) => {
    const reached = d.step > i, v = reached ? value(i) || (i === 2 ? 'Not decided' : '') : ''
    const out = b.querySelector('span')!
    b.disabled = !v || d.step >= SENT
    b.setAttribute('aria-label', v ? `Change: ${v}` : `${b.querySelector('small')!.textContent}, not answered yet`)
    if (out.textContent === v) return
    out.textContent = v
    if (v && dlg.open && !calm.matches) out.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 -10% 0)'], transform: ['translateY(8px)', 'none'] }, { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' })
  })

  /* ---------- moving between questions ---------- */
  const err = (id: string, text: string, field?: HTMLElement) => { $(id).textContent = text; field?.setAttribute('aria-invalid', String(!!text)) }
  const clearErr = () => { err('enqNeedE', '', need); err('enqNameE', '', name); err('enqEmailE', '', email); err('enqSendE', '') }
  const words = (h: HTMLElement) => {
    const t = h.textContent!.trim()
    h.replaceChildren(...t.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; return i ? [' ', s] : [s] }))
    if (!calm.matches) [...h.children].forEach((s, i) => s.animate({ opacity: [0, 1], transform: ['translateY(.35em)', 'none'] }, { duration: 520, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }))
  }
  function show(step: number, focus = true): void {
    d.step = step; save(); clearErr()
    const [q, eg] = ASK[d.kind] ?? ASK.unsure!
    steps[1]!.querySelector('h2')!.textContent = q; need.placeholder = eg
    steps.forEach((s, i) => { s.hidden = i !== step })
    dlg!.dataset.at = String(step)
    dlg!.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.kind === d.kind)))
    whenUi()
    back.hidden = step === 0 || step === SENT
    prog.style.visibility = step === SENT ? 'hidden' : ''
    prog.setAttribute('aria-valuenow', String(Math.min(step + 1, 4)))
    ;[...prog.children].forEach((x, i) => x.classList.toggle('on', i < step || step >= REVIEW))
    paint()
    const s = steps[step]!, h = s.querySelector('h2')!
    words(h)
    if (!calm.matches) [...s.children].filter(x => x !== h && !(x as HTMLElement).hidden).forEach((x, i) => x.animate({ opacity: [0, 1], transform: ['translateY(18px) scale(.985)', 'none'] }, { duration: 600, delay: 160 + i * 70, easing: 'cubic-bezier(.165,.84,.44,1)', fill: 'backwards' }))
    dlg!.querySelector('.enq-m')!.scrollTop = 0
    // typing questions put the caret in the field; the others hand focus to the question itself
    if (focus) ((step === 1 ? need : step === 3 ? (d.name ? email : name) : h) as HTMLElement).focus({ preventScroll: true })
    if (step === REVIEW) void guard()
  }
  /** straight on, or back to the finished brief when one line was being changed */
  const complete = () => !!(d.kind && d.need.length >= 10 && d.name && MAIL.test(d.email))
  let editing = false
  /** every question is a step in the browser's history, so the phone's Back button goes back one question */
  const depth = () => (history.state?.brief ? (history.state.depth as number) : 0)
  const go = (step: number) => { history.pushState({ brief: true, step, depth: depth() + 1 }, '', HASH); show(step) }
  const next = () => { const to = editing && complete() ? REVIEW : d.step + 1; editing = false; go(to) }
  const whenUi = () => {
    dlg!.querySelectorAll('[data-when]').forEach(b => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.when === d.when)))
    $('enqWhenGo').textContent = d.when || budget.value.trim() ? 'Continue' : 'Skip'
  }

  dlg.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach(b => b.addEventListener('click', async () => {
    if (moving) return
    moving = true; play('tick'); d.kind = b.dataset.kind!
    dlg.querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
    await wait(calm.matches ? 0 : 240) // long enough to see which one was picked
    moving = false; next()
  }))
  dlg.querySelectorAll<HTMLButtonElement>('[data-when]').forEach(b => b.addEventListener('click', () => { play('tick'); d.when = d.when === b.dataset.when ? '' : b.dataset.when!; save(); whenUi() }))
  budget.addEventListener('input', whenUi)
  need.addEventListener('input', () => { const left = need.maxLength - need.value.length; $('enqLeft').textContent = left < 200 ? `${left} characters left` : '' })
  for (const f of [need, budget, name, email]) f.addEventListener('input', () => { read(); if (f.getAttribute('aria-invalid') === 'true') clearErr() })
  need.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $<HTMLFormElement>('enqForm').requestSubmit() } })
  email.addEventListener('blur', () => {
    const [who, host] = email.value.trim().split('@'), good = TYPOS[(host ?? '').toLowerCase()]
    fix.hidden = !good
    if (good) { fix.textContent = `Did you mean ${who}@${good}?`; fix.onclick = () => { email.value = `${who}@${good}`; read(); fix.hidden = true; email.focus() } }
  })
  back.addEventListener('click', () => { if (busy) return; play('tick'); read(); editing = false; if (depth() > 1) history.back(); else show(d.step - 1) })
  lines.forEach((b, i) => b.addEventListener('click', () => { if (busy) return; play('tick'); read(); editing = complete(); go(i) }))

  $('enqForm').addEventListener('submit', e => {
    e.preventDefault(); read()
    if (d.step === 1) { if (d.need.length < 10) { err('enqNeedE', 'A sentence is enough, but I need a little more than that.', need); need.focus(); return } next() }
    else if (d.step === 2) next()
    else if (d.step === 3) {
      const n = !d.name, m = !MAIL.test(d.email)
      err('enqNameE', n ? 'What should I call you?' : '', name); err('enqEmailE', m ? 'That email doesn’t look complete.' : '', email)
      if (n || m) { (n ? name : email).focus(); return }
      next()
    } else if (d.step === REVIEW) void submit()
  })

  /* ---------- Turnstile: loaded on the last step only. It is a label, not a gate: a brief without a
     pass is still accepted, the server just announces it more slowly. ---------- */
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
      widget = t.render($('enqTs'), {
        sitekey: dlg!.dataset.key, action: 'enquiry', appearance: 'interaction-only', size: 'flexible',
        theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
        callback: (v: string) => { token = v; box = false; if (nudged) err('enqSendE', '') },
        'expired-callback': () => { token = '' }, 'error-callback': () => { token = ''; off = true; return true },
        'before-interactive-callback': () => { box = true }, 'after-interactive-callback': () => { box = false },
      })
    } catch { off = true }
  }

  /* ---------- sending ---------- */
  const fail = (text: string) => {
    err('enqSendE', text)
    $('enqAlt').hidden = false
    // long links are refused by many mail apps, and one Hindi letter takes nine characters in a link
    const all = Array.from(asText()), note = '\n\n[Cut short. The whole brief is copied: paste it here.]', s = encodeURIComponent('Project brief')
    let n = all.length
    while (encodeURIComponent(all.slice(0, n).join('')).length > 1600) n = Math.floor(n * .9)
    const body = encodeURIComponent(all.slice(0, n).join('') + (n < all.length ? note : ''))
    $<HTMLAnchorElement>('enqMail').href = touch.matches ? `mailto:${EMAIL}?subject=${s}&body=${body}` : `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${s}&body=${body}`
  }
  const post = async (t: string): Promise<{ ok?: boolean; error?: string }> => {
    const r = await fetch('/api/enquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ id: d.id, kind: d.kind, need: d.need, when: d.when, budget: d.budget, name: d.name, email: d.email, website: $<HTMLInputElement>('enqWebsite').value, token: t }),
    })
    const j = await r.json() as { ok?: boolean; error?: string }
    return r.ok ? j : { error: j.error ?? 'failed' }
  }
  const working = (on: boolean) => { busy = on; send.setAttribute('aria-disabled', String(on)); send.textContent = on ? 'Sending' : 'Send it'; $('enqSay').textContent = on ? 'Sending your brief' : '' }
  async function submit(): Promise<void> {
    if (busy) return
    // the check wants a tick: say so once; a second press sends without it
    if (box && !token && !nudged) { nudged = true; err('enqSendE', 'There’s a small check above. Tick it, or press Send again to skip it.'); return }
    if (!navigator.onLine) { fail('You’re offline, so it wasn’t sent. Your brief is kept here: try again when you’re back.'); return }
    working(true); err('enqSendE', '')
    const slow = setTimeout(() => fail('Still sending. If you’d rather not wait, email it instead.'), 9000)
    try {
      for (let i = 0; !token && !off && !box && i < 80; i++) await wait(100)
      // the tick box can turn up while we wait: ask before going on without it
      if (box && !token && !nudged) { nudged = true; err('enqSendE', 'There’s a small check above. Tick it, or press Send again to skip it.'); return }
      const t = token; token = '' // a pass works once
      let r = await post(t)
      // an earlier try did arrive, with other words: this is a new brief, so give it its own number
      if (r.error === 'changed') { d.id = crypto.randomUUID(); save(); r = await post(t) }
      if (r.ok) { done(); return }
      fail(r.error === 'limited' ? (t ? 'The form is very busy right now, so your brief wasn’t sent. Email it instead and it will reach me.' : 'The form is busy and the spam check didn’t run. Press Send once more, or email it instead.')
        : r.error === 'invalid' ? 'Something in the brief didn’t look right. Check the lines, or email it.'
        : 'It didn’t send. Your brief is still here: try again, or email it.')
    } catch { fail('It didn’t send. Your brief is still here: try again, or email it.') }
    finally { clearTimeout(slow); working(false); if (d.step === REVIEW && !box) void guard(true) }
  }
  function done(): void {
    $('enqSent').textContent = `Thanks, ${d.name}. I’ll read it and reply to ${d.email}.`
    show(SENT); play('chime')
    try { sessionStorage.removeItem(KEY) } catch {}
  }
  const copy = () => `To: ${EMAIL}\n\n${asText()}`
  $('enqMail').addEventListener('click', () => { void navigator.clipboard?.writeText(asText()).catch(() => {}) })
  $('enqCopy').addEventListener('click', () => { navigator.clipboard.writeText(copy()).then(() => { $('enqCopy').textContent = 'Copied'; setTimeout(() => { $('enqCopy').textContent = 'Copy the brief' }, 1500) }, () => toast('Copy didn’t work')) })

  /* ---------- opening and closing; the back button closes it too ---------- */
  let from: HTMLElement | null = null
  const open = (push = true) => {
    if (dlg.open) return
    if (d.step >= SENT) d = fresh()
    need.value = d.need; budget.value = d.budget; name.value = d.name; email.value = d.email
    $('enqAlt').hidden = true; editing = false; nudged = false
    from = document.activeElement as HTMLElement
    if (push) history.pushState({ brief: true, step: d.step, depth: 1 }, '', HASH)
    dlg.showModal(); document.documentElement.classList.add('enq-on'); play('open')
    show(Math.min(d.step, d.step === REVIEW && !complete() ? 3 : REVIEW))
  }
  dlg.addEventListener('close', () => {
    if (d.step >= SENT) d = fresh(); else { read() }
    document.documentElement.classList.remove('enq-on'); play('close')
    if (location.hash === HASH) { const n = depth(); if (n) history.go(-n); else history.replaceState(null, '', location.pathname) }
    from?.focus?.({ preventScroll: true })
  })
  dlg.addEventListener('cancel', e => { if (busy) e.preventDefault() })
  addEventListener('popstate', () => {
    if (location.hash !== HASH) { if (dlg.open) dlg.close(); return }
    if (!dlg.open) { open(false); return }
    if (d.step >= SENT) { dlg.close(); return }
    if (busy) return
    read(); editing = false; show(Math.min(history.state?.step ?? 0, REVIEW))
  })
  $('enqClose').addEventListener('click', () => { if (!busy) dlg.close() })
  $('enqDone').addEventListener('click', () => dlg.close())
  document.querySelectorAll<HTMLElement>('[data-brief]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open() }))
  if (location.hash === HASH) open(false)
}
