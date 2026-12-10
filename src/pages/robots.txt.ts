// robots.txt, generated at build (lib/seo.ts). Preview builds (NOINDEX=1) block everything so the
// workers.dev copy never competes with the real site in search.
import type { APIRoute } from 'astro'
import { SITE } from '../data/site'
import { NOINDEX } from '../lib/seo'

export const GET: APIRoute = () => new Response(NOINDEX
  ? 'User-agent: *\nDisallow: /\n'
  : `User-agent: *\nAllow: /\nDisallow: /resume/\n\nSitemap: ${SITE}/sitemap-index.xml\n`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
