// The little pill that says "Email copied" / "Link copied". Uses #toast if the page has one
// (home), otherwise creates it (blog/projects did that at runtime).
let el: HTMLElement | null = null
let timer = 0

/** Creates the toast host now (blog/projects pages did this on load, so their DOM has it from the start). */
export function ensureToast(): HTMLElement { return host() }

function host(): HTMLElement {
  if (el?.isConnected) return el
  el = document.getElementById('toast')
  if (!el) {
    el = Object.assign(document.createElement('div'), { className: 'toast' })
    el.setAttribute('role', 'status')
    document.body.appendChild(el)
  }
  return el
}

export function toast(text: string, ms = 1500): void {
  const t = host()
  t.textContent = text; t.classList.add('on')
  clearTimeout(timer); timer = window.setTimeout(() => t.classList.remove('on'), ms)
}
