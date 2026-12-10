// Hero portrait: /img/me-pagdi.webp with its background cut out on a canvas (flood fill from the
// edges, dilate, keep the largest blob, soften the edge, fade the bottom 10%), shown as an <img>.
// The avatar fades in once the intro is over (revealAvatar).

type BgTest = (r: number, g: number, b: number) => boolean
const PHOTO_SRC = '/img/me-pagdi.webp'
const S = 640

/** Background testers per photo. `pagdi`: blue sky or near-white. */
export const BG = {
  pagdi: ((r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return (b - r > 60 && b > 150) || (mn > 228 && mx - mn < 20) }) as BgTest,
  yellow: ((r, g, b) => r > 185 && g > 145 && b < 100 && (r - b) > 110 && (g - b) > 80) as BgTest,
  none: (() => false) as BgTest,
}

/** Square-crop `img` to 640px and make its background transparent. */
export function cutout(img: HTMLImageElement, isBg: BgTest): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = S
  const x = c.getContext('2d')!
  const k = Math.min(img.naturalWidth, img.naturalHeight)
  x.drawImage(img, (img.naturalWidth - k) / 2, (img.naturalHeight - k) / 2, k, k, 0, 0, S, S)
  if (isBg === BG.none) return c
  const id = x.getImageData(0, 0, S, S), d = id.data
  const bgL = (i: number) => isBg(d[i * 4]!, d[i * 4 + 1]!, d[i * 4 + 2]!)

  // 1. flood fill background from every edge pixel
  let bg = new Uint8Array(S * S)
  const st: number[] = []
  for (let i = 0; i < S; i++) { st.push(i); st.push(i * S); st.push(i * S + S - 1) }
  while (st.length) {
    const i = st.pop()!
    if (bg[i] || !bgL(i)) continue
    bg[i] = 1
    const px = i % S, py = (i / S) | 0
    if (px > 0) st.push(i - 1); if (px < S - 1) st.push(i + 1); if (py > 0) st.push(i - S); if (py < S - 1) st.push(i + S)
  }
  // 2. grow the background 3px into the halo
  for (let n = 3; n > 0; n--) {
    const nb = bg.slice()
    for (let y = 1; y < S - 1; y++) for (let x2 = 1; x2 < S - 1; x2++) {
      const i = y * S + x2
      if (!bg[i] && (bg[i - 1] || bg[i + 1] || bg[i - S] || bg[i + S])) nb[i] = 1
    }
    bg = nb
  }
  // 3. keep only the largest foreground blob
  {
    const lab = new Int32Array(S * S).fill(-1)
    let best = -1, bestN = 0, id2 = 0
    for (let i0 = 0; i0 < S * S; i0++) {
      if (bg[i0] || lab[i0]! >= 0) continue
      let n = 0; const q = [i0]; lab[i0] = id2
      while (q.length) {
        const i = q.pop()!; n++
        const px = i % S, py = (i / S) | 0
        for (const j of [px > 0 ? i - 1 : -1, px < S - 1 ? i + 1 : -1, py > 0 ? i - S : -1, py < S - 1 ? i + S : -1])
          if (j >= 0 && !bg[j] && lab[j]! < 0) { lab[j] = id2; q.push(j) }
      }
      if (n > bestN) { bestN = n; best = id2 }
      id2++
    }
    for (let i = 0; i < S * S; i++) if (!bg[i] && lab[i] !== best) bg[i] = 1
  }
  // 4. soften the edge (two box-ish blurs) and fade out the bottom 10%
  const al = new Float32Array(S * S)
  for (let i = 0; i < S * S; i++) al[i] = bg[i] ? 0 : 1
  for (let pass = 0; pass < 2; pass++) {
    const b2 = al.slice()
    for (let y = 1; y < S - 1; y++) for (let x2 = 1; x2 < S - 1; x2++) {
      const i = y * S + x2
      al[i] = (b2[i]! * 4 + b2[i - 1]! + b2[i + 1]! + b2[i - S]! + b2[i + S]!) / 8
    }
  }
  for (let i = 0; i < S * S; i++) {
    const y = (i / S) | 0, f = y > S * .9 ? Math.max(0, (S - y) / (S * .1)) : 1
    d[i * 4 + 3] = Math.round(255 * al[i]! * f)
  }
  x.putImageData(id, 0, 0)
  return c
}

const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src
})

let photo: HTMLImageElement | null = null

/** Resolves once the cut-out is in the DOM (or the photo failed to load). */
export const avatarReady: Promise<void> = loadImg(PHOTO_SRC).then(src => {
  const host = document.getElementById('portrait')
  if (!host) return
  const im = document.createElement('img')
  im.className = 'photo'; im.alt = 'Portrait of Shoryavardhaan'
  im.src = cutout(src, BG.pagdi).toDataURL('image/png')
  host.appendChild(im); photo = im
}).catch(() => {})

/** Fade the portrait in (after the intro, or when switching back to human). */
export function revealAvatar(): void {
  void avatarReady.then(() => { if (photo) requestAnimationFrame(() => photo!.classList.add('in')) })
}
