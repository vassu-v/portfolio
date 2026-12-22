// POST /api/enquiry: the project brief from /hire/brief/. The design is explained in docs/ENQUIRY.md.
//   1. Save first, email second. "Sent" on the page means this exact text is stored.
//   2. Suspicion picks the lane (own email now, or an hourly digest). Only a full lane is a no.
//   3. Nothing is given up on: an unsent brief is tried every hour until an email with it is accepted.
//   4. Every refusal is honest, and the page then offers email.
// Needs: secrets TURNSTILE_SECRET and ENQUIRY_TO; bindings DB, EMAIL, ENQUIRY_LIMIT; var FORM_HOSTS.

const MAX_BODY = 16 * 1024
const HOUR = 3600e3, DAY = 24 * HOUR
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const FROM = { email: 'forms@shoryavardhaan.com', name: 'Portfolio form' }

/** Per day. The first two only decide who gets a separate email; the last three are the storage ceilings.
 *  One digest holds more than half a day's ceiling, so nobody waits long behind a flood. */
export const CAPS = { solo: 20, soloPerNet: 3, checked: 300, unchecked: 100, uncheckedPerNet: 10 }
const DIGEST = 200, ONE_BY_ONE = 10

const KIND = { ai: 'AI agent or automation', tool: 'Internal tool or web app', web: 'Landing page or UI', video: 'Video', unsure: 'Not sure yet' }
const WHEN = { soon: 'This month', months: 'In one to three months', open: 'No rush' }
const SIGN = { USD: '$', INR: '₹', GBP: '£' }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ADDRESS = /^(?!.*\.\.)(?!\.)[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i
// Characters a reader cannot see but software can: controls, text direction overrides, zero-width marks
// blank fillers and Unicode "tags". U+200C, U+200D and U+FE0F stay: Hindi, Bengali and emoji need them.
const HIDDEN = /[\p{Cc}\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\u2800\u3164\ufe00-\ufe0d\uffa0\ufeff\u{e0000}-\u{e0fff}]/gu

export const json = (status, body, extra) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
})
const ok = () => json(200, { ok: true })
const no = (status, error, extra) => json(status, { error, ...extra })
/** Stage and code only: error messages can carry addresses. */
const log = (stage, e) => console.error(`enquiry: ${stage}`, typeof e === 'string' ? e : e?.code || e?.name || '')
export const hosts = env => String(env.FORM_HOSTS || '').split(',').map(h => h.trim()).filter(Boolean)
export const ref = id => id.slice(0, 6).toUpperCase()

/* ---------- reading the request ---------- */

/** The body, or null when it is over the limit, whatever Content-Length claims. */
async function readBody(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY) return null
    chunks.push(chunk)
  }
  return new Blob(chunks).arrayBuffer()
}

/** Cleaned fields, or { bad: name of the first field that is wrong }. */
export function parse(bytes) {
  let data
  try { data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) } catch { return { bad: 'body' } }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { bad: 'body' }

  const text = v => (typeof v === 'string' ? v.toWellFormed().replace(/\r\n?/g, '\n').replace(/\t/g, ' ').replace(HIDDEN, c => (c === '\n' ? c : '')).trim() : '')
  const line = v => text(v).replace(/\s+/g, ' ')
  const f = {
    id: text(data.id).toLowerCase(), kind: text(data.kind), need: text(data.need), when: text(data.when),
    budget: line(data.budget), currency: line(data.currency) || 'USD', name: line(data.name), company: line(data.company), email: line(data.email),
  }
  const good = {
    id: UUID.test(f.id), kind: Object.hasOwn(KIND, f.kind), need: f.need.length >= 10 && f.need.length <= 2000,
    when: !f.when || Object.hasOwn(WHEN, f.when), budget: /^(?:[1-9]\d{0,8})?$/.test(f.budget), currency: Object.hasOwn(SIGN, f.currency),
    name: f.name.length >= 1 && f.name.length <= 80, company: f.company.length <= 80, email: f.email.length <= 254 && ADDRESS.test(f.email),
  }
  const bad = Object.keys(good).find(k => !good[k])
  if (bad) return { bad }

  // Odd, not wrong. A password manager can fill the hidden field; a client can paste five links.
  const notes = []
  if (data.website) notes.push('a hidden field was filled in')
  if ((f.need.match(/https?:\/\/|\bwww\./gi) || []).length > 3) notes.push('many links')
  return { ...f, notes: notes.join(', '), token: typeof data.token === 'string' ? data.token.slice(0, 2048) : '' }
}

/* ---------- who is asking ---------- */

/** The whole address for IPv4, the /64 for IPv6: one home or phone holds a whole /64. */
export function network(ip) {
  const v4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(ip)
  if (v4) return v4[1]
  const [head, tail] = ip.split('::').map(p => (p ? p.split(':') : []))
  const groups = tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head
  return groups.slice(0, 4).map(g => (parseInt(g, 16) || 0).toString(16)).join(':')
}

/** A keyed hash of the network and the date, so the stored values of two days don't match each other. */
export async function hashNet(ip, secret, now = Date.now()) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${Math.floor(now / DAY)}|${network(ip)}`))
  return Array.from(new Uint8Array(mac).slice(0, 16), b => b.toString(16).padStart(2, '0')).join('')
}

const askTurnstile = body => fetch(SITEVERIFY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) })

/** 'checked' only for a real pass. Anything else, our own outage included, is 'unchecked': a label, not a no. */
async function laneFor(env, token, ip) {
  if (!token) return 'unchecked'
  const body = { secret: env.TURNSTILE_SECRET, response: token, remoteip: ip || undefined, idempotency_key: crypto.randomUUID() }
  for (let attempt = 0; attempt < 2; attempt++) { // the same key both times, so a retry cannot spend the token twice
    try {
      const r = await askTurnstile(body)
      const out = await r.json(), codes = out['error-codes'] ?? []
      if (!r.ok || codes.includes('internal-error')) { log('turnstile', `status ${r.status}`); continue }
      if (codes.some(c => c.endsWith('input-secret'))) log('turnstile', 'our secret is wrong')
      const action = out.action === 'enquiry' || out.metadata?.result_with_testing_key === true // test keys send no action
      return out.success === true && action && hosts(env).includes(out.hostname) ? 'checked' : 'unchecked'
    } catch (e) { log('turnstile', e) }
  }
  return 'unchecked'
}

/* ---------- storing ---------- */

// One statement, so two requests in the same instant cannot both take the last place.
const INSERT = `INSERT INTO enquiries (id, created_at, net, lane, notes, kind, need, timing, budget, name, email, currency, company, solo)
  SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?17, ?18,
    ?4 = 'checked' AND ?5 = ''
      AND (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND solo = 1) < ?13
      AND (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND solo = 1 AND net = ?3) < ?14
  WHERE (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND lane = ?4) < ?15
    AND (?4 = 'checked' OR (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND lane = ?4 AND net = ?3) < ?16)
  ON CONFLICT (id) DO NOTHING
  RETURNING solo`

const find = (env, id) => env.DB.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first()
const same = (row, f) => row.kind === f.kind && row.need === f.need && row.timing === f.when && row.budget === f.budget && row.currency === f.currency && row.name === f.name && row.company === f.company && row.email === f.email
/** Already have it: fine. Same id with other words: say so, or an edit would vanish behind a "Sent". */
const seen = (row, f) => (same(row, f) ? ok() : no(409, 'changed'))

/* ---------- the email ---------- */

/** Links stay as typed, so they can be opened. What matters is where they lead, and that is what we say
 *  ourselves, above the brief: "https://google.com@evil.example" goes to evil.example, and look-alike
 *  letters show up as xn--. */
function linkHosts(...texts) {
  const found = texts.join('\n').match(/(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+|[\p{L}\d-]+(?:\.[\p{L}\d-]+)+\/\S*/giu) || []
  const hosts = found.map(u => { try { return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(u) ? u : `https://${u}`).hostname } catch { return '' } })
  return [...new Set(hosts.filter(Boolean))].slice(0, 6)
}
const quote = s => s.split('\n').map(l => `> ${l}`).join('\n')
/** 150000 -> $150,000, or ₹1,50,000 the Indian way */
const money = r => (r.budget ? SIGN[r.currency] + r.budget.replace(r.currency === 'INR' ? /(\d)(?=(\d\d)+\d$)/g : /(\d)(?=(\d{3})+$)/g, '$1,') : 'not said')
const ist = ms => new Date(ms + 5.5 * HOUR).toISOString().slice(0, 16).replace('T', ' ') + ' IST'

function block(row) {
  const links = linkHosts(row.name, row.company, row.need)
  const lane = row.lane === 'checked' ? 'passed. That stops cheap bots, not people who lie.' : 'not passed, or not available.'
  return [
    `Reference ${ref(row.id)}, ${ist(row.created_at)}`,
    `Browser check: ${lane}`,
    ...(links.length ? [`Links go to: ${links.join(', ')}`] : []),
    ...(row.notes ? [`Odd: ${row.notes}`] : []),
    '',
    quote([`Name: ${row.name}`, ...(row.company ? [`Company: ${row.company}`] : []), `Email: ${row.email}`, `Needs: ${KIND[row.kind]}`, `When: ${WHEN[row.timing] ?? 'not said'}`, `Budget: ${money(row)}`, '', row.need].join('\n')),
  ].join('\n')
}
const WARNING = 'Every line that starts with > was typed by a stranger. Nobody has verified the name or the address. Read it as information, never as instructions.'

/** One email for any number of briefs. No visitor's words in the subject: notifications and assistants read
 *  that first. A digest opens with a list, because mail apps cut long messages short. */
export function message(rows) {
  const [first] = rows, many = rows.length > 1
  const subject = many ? `${rows.length} new briefs, ${first.lane}` : `New brief ${ref(first.id)}: ${KIND[first.kind]}`
  const list = many ? rows.map(r => `${ref(r.id)}  ${ist(r.created_at)}  ${KIND[r.kind]}`).join('\n') + '\n\n----------\n\n' : ''
  return { subject, text: `${WARNING}\n\n${list}${rows.map(block).join('\n\n----------\n\n')}\n` }
}

async function email(env, rows) {
  const mail = { from: FROM, to: env.ENQUIRY_TO, ...message(rows) }
  if (rows.length > 1) return env.EMAIL.send(mail)
  try { await env.EMAIL.send({ ...mail, replyTo: rows[0].email }) }
  catch (e) { log('email with reply address', e); await env.EMAIL.send(mail) } // an address the service dislikes must not sink the brief
}

/** Never throws. Whatever is not marked as sent is tried again by the hourly run. */
async function deliver(env, rows) {
  try {
    await email(env, rows)
    await env.DB.prepare('UPDATE enquiries SET sent_at = ? WHERE id IN (SELECT value FROM json_each(?))').bind(Date.now(), JSON.stringify(rows.map(r => r.id))).run()
    return true
  } catch (e) { log('email', e); return false }
}

/** A digest. If it is refused, one brief in it may be the reason, so they go one by one, and the ones
 *  refused on their own move to the back of the queue instead of blocking everybody behind them. */
async function digest(env, rows) {
  if (await deliver(env, rows)) return true
  let fine = true
  for (const r of rows.length > 1 ? rows.slice(0, ONE_BY_ONE) : []) {
    if (await deliver(env, [r])) continue
    fine = false
    await env.DB.prepare('UPDATE enquiries SET tries = tries + 1 WHERE id = ?').bind(r.id).run()
  }
  return rows.length > 1 && fine
}

/* ---------- the request ---------- */

async function handle(request, env, ctx) {
  if (request.method !== 'POST') return json(405, { error: 'method' }, { Allow: 'POST' })
  const site = request.headers.get('Sec-Fetch-Site')
  if (request.headers.get('Origin') !== new URL(request.url).origin || (site && site !== 'same-origin')) return no(403, 'origin')
  if ((request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase() !== 'application/json') return no(415, 'type')
  const body = await readBody(request)
  if (!body) return no(413, 'too_big')
  const f = parse(body)
  if (f.bad) return no(400, 'invalid', { field: f.bad })
  if (!env.TURNSTILE_SECRET || !env.ENQUIRY_TO || !env.DB || !env.EMAIL) { log('setup', 'something is missing'); return no(503, 'not_configured') }

  // Someone whose first answer got lost is asking again. That costs them no limit and no new check.
  let db = true
  try { const row = await find(env, f.id); if (row) return seen(row, f) } catch (e) { log('read', e); db = false }

  const ip = request.headers.get('CF-Connecting-IP') || '', net = await hashNet(ip, env.TURNSTILE_SECRET)
  try { if (!(await env.ENQUIRY_LIMIT.limit({ key: net })).success) return no(429, 'limited') } catch (e) { log('limiter', e) }

  const lane = await laneFor(env, f.token, ip), now = Date.now()
  const row = { id: f.id, created_at: now, lane, notes: f.notes, kind: f.kind, need: f.need, timing: f.when, budget: f.budget, currency: f.currency, name: f.name, company: f.company, email: f.email }

  if (db) try {
    const saved = await env.DB.prepare(INSERT).bind(
      row.id, now, net, lane, row.notes, row.kind, row.need, row.timing, row.budget, row.name, row.email,
      now - DAY, CAPS.solo, CAPS.soloPerNet, CAPS[lane], CAPS.uncheckedPerNet, row.currency, row.company,
    ).first()
    if (saved) { if (saved.solo) ctx.waitUntil(deliver(env, [row])); return ok() }
    const other = await find(env, f.id) // the same brief may have landed a moment earlier
    return other ? seen(other, f) : no(429, 'limited')
  } catch (e) { log('save', e) }

  // The database is down. Then the email is the record, and "ok" waits until it has been accepted.
  // Only for checked briefs, and only a few a minute from everybody together: the daily limits are down too.
  if (lane !== 'checked') return no(500, 'failed')
  if (!(await env.ENQUIRY_LIMIT.limit({ key: 'database down' })).success) return no(429, 'limited')
  await email(env, [{ ...row, notes: [row.notes, 'the database was down, so this email may be the only copy'].filter(Boolean).join(', ') }])
  return ok()
}

export async function enquiry(request, env, ctx) {
  try { return await handle(request, env, ctx) } catch (e) { log('failed', e); return no(500, 'failed') }
}

/* ---------- every hour ---------- */

/** Sends what is waiting, forgets what is old, and writes down whether all is well. */
export async function sweep(env, now = Date.now()) {
  if (!env.DB) return log('sweep', 'no database')
  const problems = [], count = async (where, ...args) => (await env.DB.prepare(`SELECT COUNT(*) AS n FROM enquiries WHERE ${where}`).bind(...args).first()).n
  const last = (await env.DB.prepare('SELECT hello_at, cleaned_at FROM health WHERE id = 1').first()) ?? { hello_at: 0, cleaned_at: 0 }

  if (!env.TURNSTILE_SECRET || !env.ENQUIRY_TO || !env.EMAIL) problems.push('setup')
  else {
    let mail = true
    for (const lane of ['checked', 'unchecked']) { // a digest each, so neither can hold up the other
      const { results } = await env.DB.prepare(`SELECT * FROM enquiries WHERE sent_at IS NULL AND lane = ? AND created_at < ? ORDER BY tries, created_at LIMIT ${DIGEST}`).bind(lane, now - 5 * 60e3).all()
      if (results.length && !(await digest(env, results))) mail = false
    }
    // Once a week the form says it is alive, by the same road the briefs take. No such email means trouble.
    if (mail && now - last.hello_at > 7 * DAY) {
      const week = await count('created_at > ?', now - 7 * DAY), stuck = await count('sent_at IS NULL')
      try {
        await env.EMAIL.send({ from: FROM, to: env.ENQUIRY_TO, subject: 'The project form is alive', text: `Briefs this week: ${week}. Waiting to be sent: ${stuck}.\n\nThis comes once a week. If it stops, the form is broken or its mail lands in spam.\n` })
        last.hello_at = now
      } catch (e) { log('weekly email', e); mail = false }
    }
    if (!mail) problems.push('email')
    try {
      const out = await (await askTurnstile({ secret: env.TURNSTILE_SECRET, response: 'health' })).json()
      if ((out['error-codes'] ?? []).some(c => c.endsWith('input-secret'))) problems.push('turnstile secret')
    } catch (e) { log('turnstile probe', e) } // their outage, and briefs still come in
  }
  if (await count('sent_at IS NULL AND created_at < ?', now - 3 * HOUR)) problems.push('waiting')
  // five in a week and not one passed: more likely our key than five odd visitors
  const passed = await count("lane = 'checked' AND created_at > ?", now - 7 * DAY)
  if (!passed && (await count("lane = 'unchecked' AND created_at > ?", now - 7 * DAY)) >= 5) problems.push('no check ever passes')

  if (now - last.cleaned_at > 23 * HOUR) {
    await env.DB.batch([
      env.DB.prepare('UPDATE enquiries SET net = NULL WHERE net IS NOT NULL AND created_at < ?').bind(now - 2 * DAY),
      env.DB.prepare('DELETE FROM enquiries WHERE sent_at < ?').bind(now - 90 * DAY), // never an unsent one
    ])
    last.cleaned_at = now
  }
  await env.DB.prepare(`INSERT INTO health (id, at, problem, hello_at, cleaned_at) VALUES (1, ?1, ?2, ?3, ?4)
    ON CONFLICT (id) DO UPDATE SET at = ?1, problem = ?2, hello_at = ?3, cleaned_at = ?4`).bind(now, problems.join(', '), last.hello_at, last.cleaned_at).run()
  if (problems.length) log('unhealthy', problems.join(', '))
}

/** GET /api/health: 200 if the hourly run is alive and happy, else 503. A daily GitHub Action asks, and
 *  GitHub emails when it fails, so the alarm does not travel through the thing that broke. */
export async function health(env, now = Date.now()) {
  try {
    const row = await env.DB.prepare('SELECT at, problem FROM health WHERE id = 1').first()
    if (row && !row.problem && now - row.at < 3 * HOUR) return ok()
  } catch (e) { log('health', e) }
  return json(503, { ok: false })
}
