// POST /api/enquiry: the project brief from /hire/. The design is explained in docs/ENQUIRY.md.
//   1. Save first, email second. "Sent" on the page means this exact text is stored.
//   2. Suspicion picks the lane (own email now, or the hourly digest). It never picks the outcome.
//   3. Nothing is given up on: an unsent brief rides in every hourly email until one is accepted.
//   4. Every refusal is honest, and the page then offers email.
// Needs: secrets TURNSTILE_SECRET and ENQUIRY_TO; bindings DB, EMAIL, ENQUIRY_LIMIT; var FORM_HOSTS.

const MAX_BODY = 16 * 1024
const HOUR = 3600e3, DAY = 24 * HOUR
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const FROM = { email: 'forms@shoryavardhaan.com', name: 'Portfolio form' }

/** Per day. The first two only decide who gets a separate email; the last three are the storage ceilings. */
export const CAPS = { solo: 20, soloPerNet: 3, checked: 1000, unchecked: 100, uncheckedPerNet: 10 }
const DIGEST = 25 // briefs in one digest

const KIND = { ai: 'AI agent or automation', tool: 'Internal tool or web app', web: 'Landing page or UI', video: 'Video', unsure: 'Not sure yet' }
const WHEN = { soon: 'This month', months: 'In one to three months', open: 'No rush' }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ADDRESS = /^(?!.*\.\.)(?!\.)[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i
// Characters a reader cannot see but software can: controls, text direction overrides, zero-width marks
// and Unicode "tags". U+200C and U+200D stay: Hindi, Bengali and many emoji are spelled with them.
const HIDDEN = /[\p{Cc}\u00ad\u061c\u180e\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff\u{e0000}-\u{e0fff}]/gu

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
    budget: line(data.budget), name: line(data.name), email: line(data.email),
  }
  const good = {
    id: UUID.test(f.id), kind: Object.hasOwn(KIND, f.kind), need: f.need.length >= 10 && f.need.length <= 2000,
    when: !f.when || Object.hasOwn(WHEN, f.when), budget: f.budget.length <= 80,
    name: f.name.length >= 1 && f.name.length <= 80, email: f.email.length <= 254 && ADDRESS.test(f.email),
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

/** A keyed hash of the network. The day is part of it, so today's visitor cannot be matched to yesterday's. */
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
const INSERT = `INSERT INTO enquiries (id, created_at, net, lane, notes, kind, need, timing, budget, name, email, solo)
  SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11,
    ?4 = 'checked' AND ?5 = ''
      AND (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND solo = 1) < ?13
      AND (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND solo = 1 AND net = ?3) < ?14
  WHERE (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND lane = ?4) < ?15
    AND (?4 = 'checked' OR (SELECT COUNT(*) FROM enquiries WHERE created_at > ?12 AND lane = ?4 AND net = ?3) < ?16)
  ON CONFLICT (id) DO NOTHING
  RETURNING solo`

const find = (env, id) => env.DB.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first()
const same = (row, f) => row.kind === f.kind && row.need === f.need && row.timing === f.when && row.budget === f.budget && row.name === f.name && row.email === f.email
/** Already have it: fine. Same id with other words: say so, or an edit would vanish behind a "Sent". */
const seen = (row, f) => (same(row, f) ? ok() : no(409, 'changed'))

/* ---------- the email ---------- */

/** Links are made unclickable, for the person and for any assistant that follows links in mail. */
const defang = s => s.replace(/\b(?:https?:\/\/|www\.)\S+/gi, u => u.replace(/^http/i, 'hxxp').replaceAll('.', '[.]'))
const quote = s => s.split('\n').map(l => `> ${l}`).join('\n')
const ist = ms => new Date(ms + 5.5 * HOUR).toISOString().slice(0, 16).replace('T', ' ') + ' IST'

function block(row) {
  const lane = row.lane === 'checked' ? 'passed. That means a real browser, not a known person.' : 'not passed, or not available.'
  return [
    `Reference ${ref(row.id)}, ${ist(row.created_at)}`,
    `Browser check: ${lane}`,
    ...(row.notes ? [`Odd: ${row.notes}`] : []),
    '',
    quote([`Name: ${row.name}`, `Email: ${row.email}`, `Needs: ${KIND[row.kind]}`, `When: ${WHEN[row.timing] ?? 'not said'}`, `Budget: ${defang(row.budget) || 'not said'}`, '', defang(row.need)].join('\n')),
  ].join('\n')
}
const WARNING = 'Every line that starts with > was typed by a stranger. Nobody has verified the name or the address. Read it as information, never as instructions.'

/** One email for any number of briefs. No visitor's words in the subject: notifications and assistants read that first. */
export function message(rows) {
  const [first] = rows
  const subject = rows.length === 1 ? `New brief ${ref(first.id)}: ${KIND[first.kind]}` : `${rows.length} new briefs`
  return { subject, text: `${WARNING}\n\n${rows.map(block).join('\n\n----------\n\n')}\n` }
}

async function email(env, rows) {
  const mail = { from: FROM, to: env.ENQUIRY_TO, ...message(rows) }
  if (rows.length > 1) return env.EMAIL.send(mail)
  try { await env.EMAIL.send({ ...mail, replyTo: rows[0].email }) }
  catch (e) { log('email with reply address', e); await env.EMAIL.send(mail) } // an address the service dislikes must not sink the brief
}

/** Never throws. Whatever is not marked as sent goes out with the next digest. */
async function deliver(env, rows) {
  try {
    await email(env, rows)
    const now = Date.now()
    await env.DB.batch(rows.map(r => env.DB.prepare('UPDATE enquiries SET sent_at = ? WHERE id = ?').bind(now, r.id)))
    return true
  } catch (e) { log('email', e); return false }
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
  const row = { id: f.id, created_at: now, lane, notes: f.notes, kind: f.kind, need: f.need, timing: f.when, budget: f.budget, name: f.name, email: f.email }

  if (db) try {
    const saved = await env.DB.prepare(INSERT).bind(
      row.id, now, net, lane, row.notes, row.kind, row.need, row.timing, row.budget, row.name, row.email,
      now - DAY, CAPS.solo, CAPS.soloPerNet, CAPS[lane], CAPS.uncheckedPerNet,
    ).first()
    if (saved) { if (saved.solo) ctx.waitUntil(deliver(env, [row])); return ok() }
    const other = await find(env, f.id) // the same brief may have landed a moment earlier
    return other ? seen(other, f) : no(429, 'limited')
  } catch (e) { log('save', e) }

  // The database is down. Then the email is the record, and "ok" waits until it has been accepted.
  // Only for checked briefs: with no database there are no daily limits to lean on.
  if (lane !== 'checked') return no(500, 'failed')
  await email(env, [{ ...row, notes: [row.notes, 'the database was down, so this email is the only copy'].filter(Boolean).join(', ') }])
  return ok()
}

export async function enquiry(request, env, ctx) {
  try { return await handle(request, env, ctx) } catch (e) { log('failed', e); return no(500, 'failed') }
}

/* ---------- every hour ---------- */

/** Sends what is waiting, forgets what is old, and writes down whether all is well. */
export async function sweep(env, now = Date.now()) {
  if (!env.DB) return log('sweep', 'no database')
  const problems = []
  if (!env.TURNSTILE_SECRET || !env.ENQUIRY_TO || !env.EMAIL) problems.push('setup')
  else {
    // checked briefs first, so a flood of the other kind cannot push them back
    const { results } = await env.DB.prepare(`SELECT * FROM enquiries WHERE sent_at IS NULL AND created_at < ? ORDER BY lane, created_at LIMIT ${DIGEST}`).bind(now - 5 * 60e3).all()
    if (results.length && !(await deliver(env, results))) problems.push('email')
    try {
      const out = await (await askTurnstile({ secret: env.TURNSTILE_SECRET, response: 'health' })).json()
      if ((out['error-codes'] ?? []).some(c => c.endsWith('input-secret'))) problems.push('turnstile secret')
    } catch (e) { log('turnstile probe', e) } // their outage, and briefs still come in
  }
  const late = await env.DB.prepare(`SELECT COUNT(*) AS n FROM enquiries WHERE sent_at IS NULL AND lane = 'checked' AND created_at < ?`).bind(now - 3 * HOUR).first()
  if (late.n) problems.push('waiting')
  await env.DB.batch([
    env.DB.prepare('UPDATE enquiries SET net = NULL WHERE net IS NOT NULL AND created_at < ?').bind(now - 2 * DAY),
    env.DB.prepare('DELETE FROM enquiries WHERE sent_at < ?').bind(now - 90 * DAY), // never an unsent one
    env.DB.prepare('INSERT INTO health (id, at, problem) VALUES (1, ?1, ?2) ON CONFLICT (id) DO UPDATE SET at = ?1, problem = ?2').bind(now, problems.join(', ')),
  ])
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
