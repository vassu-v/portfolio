// Cuts the sky out of public/img/me-pagdi.webp once, at build time, and writes the transparent
// hero portrait to public/img/me-cut.webp. Same steps the page used to run on every load:
// flood fill from the edges, grow 3px into the halo, keep the largest blob, soften the edge,
// fade the bottom 10%.   npm run portrait
import sharp from 'sharp'

const SRC = 'public/img/me-pagdi.webp', OUT = 'public/img/me-cut.webp', S = 640

const meta = await sharp(SRC).metadata()
const k = Math.min(meta.width, meta.height)
const { data: d } = await sharp(SRC)
  .extract({ left: Math.floor((meta.width - k) / 2), top: Math.floor((meta.height - k) / 2), width: k, height: k })
  .resize(S, S).ensureAlpha().raw().toBuffer({ resolveWithObject: true })

const isBg = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return (b - r > 60 && b > 150) || (mn > 228 && mx - mn < 20) }
const bgL = i => isBg(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])

// 1. flood fill from every edge pixel
let bg = new Uint8Array(S * S)
const st = []
for (let i = 0; i < S; i++) st.push(i, i * S, i * S + S - 1)
while (st.length) {
  const i = st.pop()
  if (bg[i] || !bgL(i)) continue
  bg[i] = 1
  const px = i % S, py = (i / S) | 0
  if (px > 0) st.push(i - 1); if (px < S - 1) st.push(i + 1); if (py > 0) st.push(i - S); if (py < S - 1) st.push(i + S)
}
// 2. grow the background 3px into the halo
for (let n = 3; n > 0; n--) {
  const nb = bg.slice()
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x
    if (!bg[i] && (bg[i - 1] || bg[i + 1] || bg[i - S] || bg[i + S])) nb[i] = 1
  }
  bg = nb
}
// 3. keep only the largest foreground blob
{
  const lab = new Int32Array(S * S).fill(-1)
  let best = -1, bestN = 0, id = 0
  for (let i0 = 0; i0 < S * S; i0++) {
    if (bg[i0] || lab[i0] >= 0) continue
    let n = 0; const q = [i0]; lab[i0] = id
    while (q.length) {
      const i = q.pop(); n++
      const px = i % S, py = (i / S) | 0
      for (const j of [px > 0 ? i - 1 : -1, px < S - 1 ? i + 1 : -1, py > 0 ? i - S : -1, py < S - 1 ? i + S : -1])
        if (j >= 0 && !bg[j] && lab[j] < 0) { lab[j] = id; q.push(j) }
    }
    if (n > bestN) { bestN = n; best = id }
    id++
  }
  for (let i = 0; i < S * S; i++) if (!bg[i] && lab[i] !== best) bg[i] = 1
}
// 4. soften the edge and fade the bottom 10%
const al = new Float32Array(S * S)
for (let i = 0; i < S * S; i++) al[i] = bg[i] ? 0 : 1
for (let pass = 0; pass < 2; pass++) {
  const b2 = al.slice()
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x
    al[i] = (b2[i] * 4 + b2[i - 1] + b2[i + 1] + b2[i - S] + b2[i + S]) / 8
  }
}
for (let i = 0; i < S * S; i++) {
  const y = (i / S) | 0, f = y > S * .9 ? Math.max(0, (S - y) / (S * .1)) : 1
  d[i * 4 + 3] = Math.round(255 * al[i] * f)
}

await sharp(d, { raw: { width: S, height: S, channels: 4 } })
  .webp({ quality: 86, alphaQuality: 90, effort: 6 }).toFile(OUT)
console.log('wrote', OUT)
