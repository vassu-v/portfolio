import { defineConfig } from 'vite'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

// Dev only: serve public/<path>/index.html for folder URLs (e.g. /blog/, /blog/<slug>),
// the way Cloudflare and Vercel already do in production.
const folderIndex = () => ({
  name: 'folder-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, q = ''] = req.url.split('?')
      if (path !== '/' && !/\.[a-z0-9]+$/i.test(path)) {
        const dir = path.endsWith('/') ? path : path + '/'
        if (existsSync(join(server.config.publicDir, dir, 'index.html'))) req.url = dir + 'index.html' + (q ? '?' + q : '')
      }
      next()
    })
  },
})

export default defineConfig({
  plugins: [folderIndex()],
  server: { open: false },
})
