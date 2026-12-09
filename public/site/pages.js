/* Shared behaviour for the generated pages (blog + projects). Mirrors index.html: spring easing, theme,
   agent cursor, .rv reveals, CRT phosphor field. Plus: blog filters/search, contents, lightbox, stack filter. */
(() => {
const d = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const page = document.body.dataset.page || ''
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/* real damped-spring physics, sampled into a CSS linear() easing (same as the home page) */
function springCurve(stiff = 120, damp = 19, mass = 1) {
  let x = 0, v = 0, t = 0; const dt = 1 / 240, pts = [0]
  while (t < 3) { const a = (-stiff * (x - 1) - damp * v) / mass; v += a * dt; x += v * dt; t += dt; pts.push(x); if (t > .25 && Math.abs(x - 1) < .0008 && Math.abs(v) < .002) break }
  const n = 48, o = []; for (let i = 0; i <= n; i++) o.push(+pts[Math.round(i / n * (pts.length - 1))].toFixed(4)); o[n] = 1
  return { easing: `linear(${o.join(',')})`, duration: Math.round(t * 1000) }
}
const SPRING = springCurve(), SOFT = springCurve(90, 19), HAS_LINEAR = CSS.supports('transition-timing-function', 'linear(0, 1)')
const EASE = HAS_LINEAR ? SPRING.easing : 'cubic-bezier(.22,1,.36,1)'
if (HAS_LINEAR) d.style.setProperty('--ease', SOFT.easing)

/* ---------- theme, header, clock, toast ---------- */
const themeBtn = $('#theme')
themeBtn.onclick = () => { const t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; localStorage.setItem('v4.theme', t) }
const typing = e => e.target.closest?.('input,textarea,select,[contenteditable]')
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return; if (e.key === 't') themeBtn.click() })
const hdr = $('header')
const clk = () => { const c = $('#clk'); if (c) c.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date()) }
clk(); setInterval(clk, 15000)
const toastEl = Object.assign(document.createElement('div'), { className: 'toast' }); toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl)
const toast = t => { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('on'), 1500) }

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .06 })
$$('.rv').forEach((el, i) => { el.style.transitionDelay = Math.min(i, 8) * 60 + 'ms'; io.observe(el) })

/* ---------- agent cursor ---------- */
const cur = $('#cur'), tag = $('#curTag'), arrow = cur && cur.querySelector('.arrow')
if (cur && fine) {
  d.classList.add('cur-on'); let mx = -100, my = -100, cx = -100, cy = -100, vx = 0, rot = 0, label = 'shorya'
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY; cur.classList.add('on')
    const t = e.target.closest('[data-cur]'); const want = t ? t.dataset.cur : (e.target.closest('a,button,summary') ? 'click' : 'shorya')
    if (want !== label) { label = want; tag.textContent = want; tag.animate([{ transform: 'scale(.7)', opacity: .4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }) }
  }, { passive: true })
  document.addEventListener('mouseleave', () => cur.classList.remove('on'))
  ;(function loop(now) {
    const nx = lerp(cx, mx, .32), ny = lerp(cy, my, .32); vx = lerp(vx, nx - cx, .25); cx = nx; cy = ny
    rot = lerp(rot, clamp(vx * 1.6, -22, 22) + (reduce ? 0 : Math.sin(now / 600) * 2.5), .18)
    cur.style.transform = `translate(${cx - 3}px,${cy - 2}px)`; arrow.style.transform = `rotate(${rot}deg)`; tag.style.rotate = `${rot * .35}deg`
    requestAnimationFrame(loop)
  })(performance.now())
}

/* ---------- CRT phosphor field ---------- */
;(function () {
  const cv = $('#crt'); if (!cv) return
  const cx = cv.getContext('2d'), soft = document.body.dataset.crt === 'soft'
  let W = 0, H = 0, cols = 0, rows = 0, CELL = 36, cmx = -1e4, cmy = -1e4, last = 0, vis = !document.hidden, drawn = false
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); CELL = innerWidth < 600 ? 26 : 36; W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL); drawn = false }
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', () => vis = !document.hidden)
  addEventListener('pointermove', e => { cmx = e.clientX; cmy = e.clientY }, { passive: true })
  const seed = new Float32Array(4096).map(() => Math.random())
  // reading pages: the field sits behind the title and dims away once you're reading
  const fade = () => soft ? clamp(1 - scrollY / (innerHeight * .75), .0, 1) : 1
  function frame(now) {
    requestAnimationFrame(frame)
    if (!vis || (reduce && drawn) || now - last < 50) return
    const k = fade(); cv.style.opacity = soft ? String(k * (d.dataset.theme === 'light' ? .55 : .9)) : ''
    if (soft && k <= .01) { if (drawn) { cx.clearRect(0, 0, W, H); drawn = false } last = now; return }
    last = now; drawn = true; const t = now / 1000
    const light = d.dataset.theme === 'light'; cx.clearRect(0, 0, W, H)
    const g = light ? '26,127,55' : '57,211,83', maxA = light ? .16 : .22, sc = scrollY * .008
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = x * .3, v = y * .3 + sc * 1.8
      let f = Math.sin(u * 1.3 + t * .35) + Math.sin(v * 1.1 - t * .28) + Math.sin((u + v) * .7 + t * .22) + Math.sin(Math.hypot(u - 6, v - 4) * .9 - t * .5)
      f = Math.pow((f + 4) / 8, 3.2)
      const px = x * CELL + CELL / 2, py = y * CELL + CELL / 2, dd = Math.hypot(px - cmx, py - cmy); if (dd < 160) f += (1 - dd / 160) * .35
      f *= .82 + .18 * Math.sin(t * 3 + seed[(x * 31 + y * 17) & 4095] * 20)
      if (f < .05) continue
      cx.fillStyle = `rgba(${g},${Math.min(maxA, f * maxA * 1.4)})`; cx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4)
    }
  }
  requestAnimationFrame(frame)
})()

/* ---------- scroll: lifted header, reading progress, contents ---------- */
const rd = $('#rd'), readbar = $('#readbar'), h1 = $('.ahead h1'), prose = $('.post .body')
const tocLinks = $$('.toc a'), heads = tocLinks.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean)
let ticking = false
function onScroll() {
  ticking = false
  hdr.classList.toggle('lifted', scrollY > 12)
  if (rd && h1 && prose) {
    hdr.classList.toggle('reading', h1.getBoundingClientRect().bottom < 60)
    const r = prose.getBoundingClientRect(), p = clamp((innerHeight * .4 - r.top) / Math.max(1, r.height - innerHeight * .4), 0, 1)
    rd.style.setProperty('--p', p.toFixed(4)); if (readbar) readbar.style.setProperty('--p', p.toFixed(4))
  }
  if (heads.length) {
    let on = -1; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .3) on = i })
    tocLinks.forEach((a, i) => a.classList.toggle('on', i === on))
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }, { passive: true })
addEventListener('resize', onScroll); onScroll()
if (rd) rd.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
$$('.mtoc a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false))

/* heading anchors copy their link; code blocks copy their code */
document.addEventListener('click', e => {
  const anc = e.target.closest('.anc')
  if (anc) { e.preventDefault(); history.replaceState(null, '', anc.hash); document.getElementById(anc.hash.slice(1))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'), () => {}) }
  const cp = e.target.closest('.cpy')
  if (cp) { const code = cp.parentElement.querySelector('pre')?.innerText || ''; navigator.clipboard?.writeText(code).then(() => { cp.textContent = 'Copied'; setTimeout(() => cp.textContent = 'Copy', 1400) }, () => {}) }
})

/* ---------- lightbox: figures open with a spring from where they sit ---------- */
let lb = null
function openLb(img) {
  if (lb) return
  const fig = img.closest('figure'), cap = fig?.querySelector('figcaption')?.textContent || ''
  lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', img.alt || 'Image'); lb.dataset.cur = 'close'
  lb.innerHTML = `<figure><img alt=""></figure>`
  const big = lb.querySelector('img'); big.src = img.currentSrc || img.src; big.alt = img.alt
  if (cap) { const fc = document.createElement('figcaption'); fc.textContent = cap; lb.firstChild.appendChild(fc) }
  document.body.appendChild(lb); lb.tabIndex = -1; lb.focus({ preventScroll: true })
  const from = img.getBoundingClientRect()
  const go = () => {
    lb.classList.add('on')
    if (reduce) return
    const to = big.getBoundingClientRect(); if (!to.width) return
    big.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: SPRING.duration, easing: EASE })
  }
  big.complete ? requestAnimationFrame(go) : big.addEventListener('load', go, { once: true })
  lb._img = img
  lb.addEventListener('click', closeLb)
}
function closeLb() {
  if (!lb) return; const el = lb, big = el.querySelector('img'), img = el._img; lb = null
  el.classList.remove('on')
  if (!reduce && img.isConnected) {
    const to = img.getBoundingClientRect(), from = big.getBoundingClientRect()
    if (from.width) big.animate([{ transform: 'none', transformOrigin: '0 0' }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width})`, transformOrigin: '0 0' }], { duration: Math.min(SPRING.duration, 650), easing: EASE, fill: 'forwards' })
  }
  setTimeout(() => el.remove(), reduce ? 0 : 450); img.focus?.({ preventScroll: true })
}
$$('[data-zoom] img').forEach(img => {
  img.tabIndex = 0; img.setAttribute('role', 'button'); img.dataset.cur = 'zoom'
  img.addEventListener('click', () => openLb(img))
  img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(img) } })
})
addEventListener('keydown', e => { if (e.key === 'Escape') closeLb() })

/* ---------- segmented pill with a sliding thumb ---------- */
function seg(el, onPick) {
  const thumb = el.querySelector('.thumb'), btns = () => [...el.querySelectorAll('button:not([hidden])')]
  const place = (instant) => {
    const on = btns().find(b => b.classList.contains('on')); if (!on) return
    if (instant) { thumb.style.transition = 'none'; requestAnimationFrame(() => thumb.style.transition = '') }
    thumb.style.width = on.offsetWidth + 'px'; thumb.style.transform = `translateX(${on.offsetLeft}px)`
  }
  const set = b => { [...el.querySelectorAll('button')].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b) }); place(); b.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' }) }
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b); onPick(b) })
  const ovf = () => { const o = el.scrollWidth > el.clientWidth + 2; el.classList.toggle('ovf', o); el.classList.toggle('end', o && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) }
  el.addEventListener('scroll', ovf, { passive: true })
  new ResizeObserver(() => { place(true); ovf() }).observe(el)
  document.fonts?.ready.then(() => place(true))
  return { set, place }
}

/* ---------- FLIP-free filtering: rows that stay keep still, rows that change fade ---------- */
function fadeIn(els) { if (reduce) return; els.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(i, 8) * 30, easing: EASE })) }

/* ---------- floating hero preview on post rows ---------- */
function peek() {
  const pk = $('#peek'); if (!pk || !fine) return
  const im = pk.querySelector('img'); let x = 0, y = 0, tx = 0, ty = 0, raf = 0
  const loop = () => { x += (tx - x) * .15; y += (ty - y) * .15; pk.style.transform = `translate(${x}px,${y}px)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0 }
  addEventListener('mousemove', e => { tx = Math.min(e.clientX + 28, innerWidth - 270); ty = clamp(e.clientY - 80, 70, innerHeight - 320); if (!raf) raf = requestAnimationFrame(loop) }, { passive: true })
  $$('.pr[data-hero]').forEach(r => {
    r.addEventListener('mouseenter', e => { if (im.getAttribute('src') !== r.dataset.hero) im.src = r.dataset.hero; x = tx; y = ty; pk.classList.add('on') })
    r.addEventListener('mouseleave', () => pk.classList.remove('on'))
  })
}

/* ---------- blog index: category, tag, search ---------- */
if (page === 'blog-index') {
  const rows = $$('.pr'), q = $('#q'), empty = $('#empty'), emptyQ = $('#emptyQ'), activeTag = $('#activeTag'), segEl = $('.seg')
  const params = new URLSearchParams(location.search)
  const st = { c: params.get('c') || '', tag: params.get('tag') || '', q: params.get('q') || '' }
  let body = null, loading = null
  const loadBody = () => loading ||= fetch('/blog/search.json').then(r => r.json()).then(a => { body = new Map(a.map(x => [x.slug, x.text.toLowerCase()])); body.raw = new Map(a.map(x => [x.slug, x.text])); apply(false) }).catch(() => {})
  const escHtml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  function snippet(slug, terms) {
    const raw = body?.raw.get(slug); if (!raw) return ''
    const low = raw.toLowerCase(), i = Math.min(...terms.map(t => low.indexOf(t)).filter(i => i >= 0)); if (!isFinite(i)) return ''
    const a = Math.max(0, raw.lastIndexOf(' ', Math.max(0, i - 60)) + 1), b = raw.indexOf(' ', Math.min(raw.length, i + 110))
    const s = escHtml((a > 0 ? '…' : '') + raw.slice(a, b < 0 ? raw.length : b) + (b > 0 ? '…' : ''))
    return s.replace(new RegExp(`(${terms.map(t => reEsc(escHtml(t))).join('|')})`, 'gi'), '<mark>$1</mark>')
  }
  const segApi = seg(segEl, b => { st.c = b.dataset.c; apply() })
  function apply(animate = true) {
    const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean)
    if (terms.length && !body) loadBody()
    const shown = []
    rows.forEach(r => {
      const meta = r.dataset.s, b = body?.get(r.dataset.slug) || ''
      const inMeta = terms.every(t => meta.includes(t)), inAll = terms.every(t => meta.includes(t) || b.includes(t))
      const ok = (!st.c || r.dataset.cat === st.c) && (!st.tag || r.dataset.tags.split(' ').includes(st.tag)) && (!terms.length || inAll)
      const was = !r.classList.contains('hide'); r.classList.toggle('hide', !ok)
      const sn = r.querySelector('.snip'), html = ok && terms.length && !inMeta ? snippet(r.dataset.slug, terms) : ''
      sn.hidden = !html; sn.innerHTML = html
      if (ok && !was) shown.push(r)
    })
    $$('.yr').forEach(y => y.classList.toggle('hide', !y.querySelector('.pr:not(.hide)')))
    const none = rows.every(r => r.classList.contains('hide')); empty.hidden = !none
    emptyQ.textContent = st.q ? `“${st.q}”` : 'that filter'
    activeTag.hidden = !st.tag
    if (st.tag) activeTag.innerHTML = `Tagged <button type="button" class="chip on" data-cur="clear">${escHtml(st.tag.replace(/-/g, ' '))}</button>`
    $$('.topics .chip').forEach(c => c.classList.toggle('on', c.dataset.tag === st.tag))
    if (animate) fadeIn(shown)
    const u = new URLSearchParams(); if (st.c) u.set('c', st.c); if (st.tag) u.set('tag', st.tag); if (st.q) u.set('q', st.q)
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''))
  }
  const cb = segEl.querySelector(`button[data-c="${CSS.escape(st.c)}"]`) || segEl.querySelector('button'); segApi.set(cb)
  q.value = st.q
  let tq = 0
  q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => { st.q = q.value.trim(); apply() }, 90) })
  q.addEventListener('focus', loadBody, { once: true })
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; st.q = ''; apply(); q.blur() } })
  addEventListener('keydown', e => { if (e.key === '/' && !typing(e) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); q.focus() } })
  activeTag.addEventListener('click', e => { if (e.target.closest('button')) { st.tag = ''; apply() } })
  $$('.topics .chip').forEach(c => c.addEventListener('click', e => {
    e.preventDefault(); st.tag = st.tag === c.dataset.tag ? '' : c.dataset.tag; apply()
    $('#posts').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }))
  $('#reset').onclick = () => { st.c = ''; st.tag = ''; st.q = ''; q.value = ''; segApi.set(segEl.querySelector('button')); apply() }
  apply(false)
  peek()
}
if (page === 'blog-list') peek()

/* ---------- projects: filter by stack ---------- */
if (page === 'projects') {
  const segEl = $('#stackSeg'), extra = segEl.querySelector('.extra'), items = $$('.case,.sc'), empty = $('#empty'), emptyQ = $('#emptyQ')
  const names = new Map($$('button[data-stack]').filter(b => b.dataset.stack).map(b => [b.dataset.stack, b.textContent]))
  let cur = new URLSearchParams(location.search).get('stack') || ''
  const api = seg(segEl, b => { cur = b.dataset.stack; apply() })
  function pick(s) {
    const b = s && segEl.querySelector(`button[data-stack="${CSS.escape(s)}"]:not(.extra)`)
    if (s && !b) { extra.hidden = false; extra.dataset.stack = s; extra.textContent = names.get(s) || s; api.set(extra) }
    else { extra.hidden = true; extra.classList.remove('on'); api.set(b || segEl.querySelector('button')) }
  }
  function apply(animate = true) {
    const shown = []
    items.forEach(it => { const ok = !cur || it.dataset.stack.split(' ').includes(cur); const was = !it.classList.contains('hide'); it.classList.toggle('hide', !ok); if (ok && !was) shown.push(it) })
    $$('.grp').forEach(g => g.classList.toggle('hide', !g.querySelector('.case:not(.hide),.sc:not(.hide)')))
    $$('.case .chip,.sc .chip').forEach(c => c.classList.toggle('on', c.dataset.stack === cur))
    empty.hidden = items.some(i => !i.classList.contains('hide')); emptyQ.textContent = names.get(cur) || cur
    if (animate) fadeIn(shown)
    history.replaceState(null, '', location.pathname + (cur ? '?stack=' + encodeURIComponent(cur) : ''))
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('.case .chip,.sc .chip'); if (!c) return
    e.preventDefault(); cur = cur === c.dataset.stack ? '' : c.dataset.stack; pick(cur); apply()
    segEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' })
  })
  $('#reset').onclick = () => { cur = ''; pick(''); apply() }
  pick(cur); apply(false)
}
})()
