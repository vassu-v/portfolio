import { defineConfig, fontProviders } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { unified } from '@astrojs/markdown-remark'
import { remarkDefinitionList, defListHastHandlers } from 'remark-definition-list'
import { remarkContainers } from './src/lib/markdown/remark-containers'
import { rehypeSite } from './src/lib/markdown/rehype-site'
import { githubCache } from './src/integrations/github-cache'
import { contentMedia } from './src/integrations/content-media'
import { lastmodMap, thinTagPaths } from './src/integrations/sitemap-lastmod'

const LASTMOD = await lastmodMap()
const THIN_TAGS = thinTagPaths()
import { SITE } from './src/data/site'

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: SITE,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  server: { port: 4321, host: 'localhost' },
  devToolbar: { enabled: false },
  // Geist, downloaded at build time and served from this site (no render-blocking Google Fonts CSS),
  // with size-matched fallbacks so the font swap doesn't shift the layout.
  fonts: [
    { provider: fontProviders.google(), name: 'Geist', cssVariable: '--font-geist', weights: ['400 700'], styles: ['normal'], subsets: ['latin'], fallbacks: ['system-ui', 'sans-serif'] },
    { provider: fontProviders.google(), name: 'Geist Mono', cssVariable: '--font-geist-mono', weights: ['400 500'], styles: ['normal'], subsets: ['latin'], fallbacks: ['ui-monospace', 'monospace'] },
  ],
  integrations: [contentMedia(), sitemap({
    filter: page => !THIN_TAGS.has(new URL(page).pathname) && !page.endsWith('/hire/brief/'),
    // real per-page dates (post dates, git history), never the build time
    serialize: item => { const d = LASTMOD.get(new URL(item.url).pathname); return d ? { ...item, lastmod: d } : item },
  }), githubCache()],
  markdown: {
    // Same output as the old markdown-it setup: no smart quotes, GFM tables/footnotes,
    // `::: pull` / `::: note` containers, definition lists, heading anchors, figures, wrapped code.
    processor: unified({
      gfm: true,
      smartypants: false,
      remarkPlugins: [remarkContainers, remarkDefinitionList],
      rehypePlugins: [rehypeSite],
      remarkRehype: { handlers: defListHastHandlers },
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
})
