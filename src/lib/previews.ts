// Silent preview loops for [data-prev] videos (the /hire/ page and the home Work section): each one
// loads and plays only while it is on screen, and never with reduced motion. The poster shows until
// the first frame is ready.
export function initPreviews(root: ParentNode = document): { pause(): void; resume(): void } {
  const vids = [...root.querySelectorAll<HTMLVideoElement>('video[data-prev]')]
  const seen = new Set<HTMLVideoElement>()
  let held = false
  const play = (v: HTMLVideoElement) => {
    if (!v.src) { v.src = v.dataset.prev!; v.addEventListener('playing', () => v.classList.add('rolling'), { once: true }) }
    v.play().catch(() => {})
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target as HTMLVideoElement
      if (e.isIntersecting) { seen.add(v); if (!held) play(v) }
      else { seen.delete(v); v.pause() }
    }), { rootMargin: '80px' })
    vids.forEach(v => io.observe(v))
  }
  return {
    pause() { held = true; vids.forEach(v => v.pause()) },
    resume() { held = false; seen.forEach(play) },
  }
}
