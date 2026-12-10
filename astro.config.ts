import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { unified } from '@astrojs/markdown-remark'
import { remarkDefinitionList, defListHastHandlers } from 'remark-definition-list'
import { remarkContainers } from './src/lib/markdown/remark-containers'
import { rehypeSite } from './src/lib/markdown/rehype-site'
import { githubCache } from './src/integrations/github-cache'
import { contentMedia } from './src/integrations/content-media'
import { SITE } from './src/data/site'

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: SITE,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  server: { port: 4321, host: 'localhost' },
  devToolbar: { enabled: false },
  integrations: [contentMedia(), sitemap({ filter: page => !page.includes('/resume/') }), githubCache()],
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
