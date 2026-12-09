// Phosphor tile for projects without a screenshot: the CRT field, frozen, seeded by the slug.
// Build-time only; same numbers as the old build's pixelArt(), so the tiles render identically.
export interface PixelRect { x: number; y: number; opacity: string }

export function pixelArt(seedText: string): PixelRect[] {
  let seed = [...seedText].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const C = 32, R = 20, ph = rnd() * 6.28, ph2 = rnd() * 6.28, cx = 6 + rnd() * 20, cy = 4 + rnd() * 12
  const rects: PixelRect[] = []
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
    const u = x * .3, v = y * .3
    let f = Math.sin(u * 1.3 + ph) + Math.sin(v * 1.1 - ph2) + Math.sin((u + v) * .7 + ph * .5) + Math.sin(Math.hypot(x - cx, y - cy) * .27 - ph2)
    f = Math.pow((f + 4) / 8, 3.2) * (.82 + .18 * rnd())
    if (f < .05) continue
    rects.push({ x: x * 10 + 1.5, y: y * 10 + 1.5, opacity: Math.min(1, f * 1.5).toFixed(2) })
  }
  return rects
}
