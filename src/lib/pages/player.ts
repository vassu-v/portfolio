// The /hire/ video player: a tile opens its full cut, with sound, in a <dialog> with our own controls.
// Previous/next walk the wall in reading order. Click or space pauses, left/right seek 5 s, Esc closes.
// The page behind holds still and its previews stop while the player is open.
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function initPlayer(previews: { pause(): void; resume(): void }): void {
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
  const dlg = $<HTMLDialogElement>('vdlg'), v = $<HTMLVideoElement>('vdlgv'), seek = $<HTMLInputElement>('plSeek')
  const box = dlg.querySelector('.pl')!, tiles = [...document.querySelectorAll<HTMLButtonElement>('.hr-tile')]
  let at = 0, dragging = false

  const load = (i: number) => {
    at = (i + tiles.length) % tiles.length
    const t = tiles[at]!
    dlg.classList.toggle('wide', t.classList.contains('w'))
    $('vdlgt').textContent = t.dataset.title!
    $('vdlgn').textContent = `${at + 1} of ${tiles.length}`
    v.poster = `/video/hire/${t.dataset.vid}.poster.webp`
    v.src = `/video/hire/${t.dataset.vid}.mp4`
    draw()
    v.play().catch(() => {}) // blocked: the big play button stays
  }
  const draw = () => {
    const d = v.duration || 0, p = d ? v.currentTime / d : 0
    if (!dragging) seek.value = String(Math.round(p * 1000))
    seek.style.setProperty('--p', `${dragging ? +seek.value / 10 : p * 100}%`)
    seek.setAttribute('aria-valuetext', `${clock(v.currentTime)} of ${clock(d)}`)
    $('plTime').textContent = d ? `${clock(v.currentTime)} / ${clock(d)}` : clock(0)
  }
  const state = () => {
    box.classList.toggle('paused', v.paused); box.classList.toggle('muted', v.muted)
    $('plPlay').setAttribute('aria-label', v.paused ? 'Play' : 'Pause')
    $('plMute').setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute')
  }
  const toggle = () => { v.paused ? v.play().catch(() => {}) : v.pause() }
  const jump = (s: number) => { v.currentTime = Math.min(Math.max(v.currentTime + s, 0), v.duration || 0) }

  tiles.forEach((t, i) => t.addEventListener('click', () => {
    if (dlg.open) return
    previews.pause()
    document.documentElement.classList.add('hr-lock')
    dlg.showModal()
    $('plPlay').focus({ preventScroll: true })
    load(i)
  }))
  for (const e of ['timeupdate', 'loadedmetadata', 'seeked']) v.addEventListener(e, draw)
  for (const e of ['play', 'pause', 'volumechange', 'ended']) v.addEventListener(e, state)
  v.addEventListener('click', toggle)
  $('plPlay').addEventListener('click', toggle)
  $('plMute').addEventListener('click', () => { v.muted = !v.muted })
  $('plPrev').addEventListener('click', () => load(at - 1))
  $('plNext').addEventListener('click', () => load(at + 1))
  $('plFull').addEventListener('click', () => {
    const ios = v as HTMLVideoElement & { webkitEnterFullscreen?(): void }
    v.requestFullscreen ? v.requestFullscreen().catch(() => {}) : ios.webkitEnterFullscreen?.()
  })
  // full screen shows only the video element, so it gets the browser's own controls there
  document.addEventListener('fullscreenchange', () => { v.controls = document.fullscreenElement === v })
  seek.addEventListener('input', () => { dragging = true; if (v.duration) v.currentTime = +seek.value / 1000 * v.duration; draw() })
  seek.addEventListener('change', () => { dragging = false; draw() })
  dlg.addEventListener('keydown', e => {
    if (e.key === ' ' && !(e.target as Element).closest('button')) { e.preventDefault(); toggle() }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); jump(e.key === 'ArrowRight' ? 5 : -5) }
  })
  $('vdlgx').addEventListener('click', () => dlg.close())
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() })
  dlg.addEventListener('close', () => {
    v.pause(); v.removeAttribute('src'); v.removeAttribute('poster'); v.load(); v.controls = false; dragging = false
    document.documentElement.classList.remove('hr-lock')
    previews.resume()
    tiles[at]!.focus({ preventScroll: true })
  })
}
