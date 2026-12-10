// Hero portrait: /img/me-cut.webp, already cut out at build time (scripts/cut-portrait.mjs,
// `npm run portrait`). The avatar fades in once the intro is over (revealAvatar).

const PHOTO_SRC = '/img/me-cut.webp'

let photo: HTMLImageElement | null = null

/** Resolves once the portrait is decoded and in the DOM (or failed to load). */
export const avatarReady: Promise<void> = (async () => {
  const host = document.getElementById('portrait')
  if (!host) return
  const im = new Image()
  im.className = 'photo'; im.alt = 'Portrait of Shoryavardhaan'
  im.width = im.height = 640
  im.src = PHOTO_SRC
  try { await im.decode() } catch { return }
  host.appendChild(im); photo = im
})()

/** Fade the portrait in (after the intro, or when switching back to human). */
export function revealAvatar(): void {
  void avatarReady.then(() => { if (photo) requestAnimationFrame(() => photo!.classList.add('in')) })
}
