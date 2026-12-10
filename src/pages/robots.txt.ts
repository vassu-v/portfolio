// robots.txt, generated at build (lib/seo.ts). Rules:
// - search engines and AI assistants are welcome everywhere public (that's how people find me);
// - the noindexed résumé page and the generated JSON/data plumbing are not for search results;
// - a few aggressive scrapers that ignore rate limits are shut out entirely;
// - preview builds (NOINDEX=1) block everything so a preview copy never competes with the real site.
import type { APIRoute } from 'astro'
import { SITE } from '../data/site'
import { NOINDEX } from '../lib/seo'

const SEARCH = ['Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot', 'Slurp']
const AI = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Meta-ExternalAgent', 'MistralAI-User', 'cohere-ai', 'DuckAssistBot', 'YouBot']
const BLOCKED = ['Bytespider', 'MJ12bot', 'DotBot', 'BLEXBot', 'DataForSeoBot', 'PetalBot', 'SeekportBot', 'Barkrowler']
const PRIVATE = ['/resume/', '/data/', '/_astro/']

const group = (bots: string[], lines: string[]) => [...bots.map(b => `User-agent: ${b}`), ...lines, ''].join('\n')

export const GET: APIRoute = () => {
  if (NOINDEX) return new Response('# Preview build: not for search engines.\nUser-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  const body = [
    `# ${SITE}`,
    '# Search engines and AI assistants: welcome. Everything public is yours to read and cite.',
    `# For agents: ${SITE}/agents/ (also /agents.json, /llms.txt, /llms-full.txt) has all of it in one place.`,
    '',
    '# search engines',
    group(SEARCH, ['Allow: /', ...PRIVATE.map(p => `Disallow: ${p}`)]),
    '# AI search and assistants',
    group(AI, ['Allow: /', 'Allow: /llms.txt', 'Allow: /llms-full.txt', 'Allow: /agents.json', 'Allow: /data/', ...PRIVATE.filter(p => p !== '/data/').map(p => `Disallow: ${p}`)]),
    '# scrapers that ignore crawl limits',
    group(BLOCKED, ['Disallow: /']),
    '# everyone else',
    group(['*'], ['Allow: /', ...PRIVATE.map(p => `Disallow: ${p}`), 'Crawl-delay: 2']),
    `Sitemap: ${SITE}/sitemap-index.xml`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
