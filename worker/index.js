// Runs for /video/* and /api/* (wrangler.jsonc, run_worker_first), and hourly on a cron; every other
// request is served as a plain static file and never touches this code.
// /api/* is the project brief (worker/enquiry.js).
// Why the video part exists: Workers static assets ignore the Range header and answer 200 with the whole file, and
// Safari (every browser on an iPhone) refuses to play a video from a server that does that.

import { enquiry, health, hosts, json, sweep } from './enquiry.js'

/** "bytes=0-99" | "bytes=100-" | "bytes=-100" -> [first, last], null = not a single range, false = unsatisfiable */
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((header || '').trim())
  if (!m || (!m[1] && !m[2])) return null
  const first = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]))
  const last = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  return first >= size || first > last ? false : [first, last]
}

export default {
  async fetch(request, env, ctx) {
    const { hostname, pathname } = new URL(request.url)
    if (pathname.startsWith('/api/')) {
      // only on the real site: workers.dev and preview addresses sit outside its firewall rules
      if (hosts(env).includes(hostname)) {
        if (pathname === '/api/enquiry') return enquiry(request, env, ctx)
        if (pathname === '/api/health') return health(env)
      }
      return json(404, { error: 'not_found' })
    }

    const plain = new Headers(request.headers)
    plain.delete('Range')
    const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: plain }))
    if (res.status !== 200) return res

    const headers = new Headers(res.headers)
    headers.set('Accept-Ranges', 'bytes')
    headers.set('Cache-Control', 'public, max-age=86400')
    const range = request.headers.get('Range')
    if (request.method !== 'GET' || !range) return new Response(res.body, { status: 200, headers })

    const body = await res.arrayBuffer() // clips are at most ~11 MB
    const size = body.byteLength, r = parseRange(range, size)
    if (r === null) return new Response(body, { status: 200, headers })
    if (r === false) {
      headers.set('Content-Range', `bytes */${size}`)
      headers.delete('Content-Length')
      return new Response(null, { status: 416, headers })
    }
    headers.set('Content-Range', `bytes ${r[0]}-${r[1]}/${size}`)
    headers.set('Content-Length', String(r[1] - r[0] + 1))
    return new Response(body.slice(r[0], r[1] + 1), { status: 206, headers })
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(sweep(env))
  },
}
