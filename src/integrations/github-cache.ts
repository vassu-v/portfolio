// Build-time cache of the GitHub contribution calendar (public/data/github.json), used by the home
// page only when the live fetch fails. Source: github.com's own calendar page, falling back to the
// public jogruber proxy. Never fails the build: if both sources are down it keeps the previous cache.
// Runs on `astro build` only (dev uses whatever cache is on disk).
import type { AstroIntegration } from 'astro'
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { GITHUB_USER as USER } from '../data/site'

export interface GithubDay { d: string; c: number; l: number }
export interface GithubCache { user: string; total: number; updated: string; days: GithubDay[] }

async function fromGitHub(): Promise<GithubDay[]> {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { signal: AbortSignal.timeout(15000) })).text()
  const level = new Map<string, [string, number]>(), count = new Map<string, number>()
  for (const m of html.matchAll(/data-date="(\d{4}-\d\d-\d\d)" id="([^"]+)"[^>]*data-level="(\d)"/g)) level.set(m[2]!, [m[1]!, +m[3]!])
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = /^(\d[\d,]*) contribution/.exec(m[2]!.trim())
    count.set(m[1]!, n ? +n[1]!.replace(/,/g, '') : 0)
  }
  const days = [...level].map(([id, [d, l]]) => ({ d, c: count.get(id) ?? 0, l })).sort((a, b) => a.d.localeCompare(b.d))
  if (days.length < 300) throw new Error('calendar not found in page')
  return days
}

async function fromProxy(): Promise<GithubDay[]> {
  const j = await (await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { signal: AbortSignal.timeout(15000) })).json() as { contributions: { date: string; count: number; level: number }[] }
  return j.contributions.map(x => ({ d: x.date, c: x.count, l: x.level }))
}

// Skip the refresh with SKIP_GITHUB_CACHE=1 (any value but 0/false/no), `npm run build --skip-github-cache`
// (npm passes it on as npm_config_skip_github_cache), or `astro build --skip-github-cache`.
const on = (v: string | undefined) => v !== undefined && v !== '' && !/^(0|false|no|off)$/i.test(v.trim())
export const skipGithubCache = (): boolean =>
  on(process.env.SKIP_GITHUB_CACHE) || on(process.env.npm_config_skip_github_cache) || process.argv.includes('--skip-github-cache')

export function githubCache(): AstroIntegration {
  let publicDir: URL
  return {
    name: 'github-cache',
    hooks: {
      'astro:config:done': ({ config }) => { publicDir = config.publicDir },
      'astro:build:start': async ({ logger }) => {
        if (skipGithubCache()) { logger.info('skipped (SKIP_GITHUB_CACHE)'); return }
        const dir = new URL('data/', publicDir), out = new URL('github.json', dir)
        let days: GithubDay[] | undefined, source = ''
        for (const [name, fn] of [['github.com', fromGitHub], ['jogruber proxy', fromProxy]] as const) {
          try { days = await fn(); source = name; break } catch (e) { logger.warn(`${name} failed (${(e as Error).message})`) }
        }
        if (!days) {
          logger.warn(existsSync(out) ? 'keeping previous cache' : 'no data and no cache; the home page will show an empty map')
          return
        }
        const total = days.reduce((s, x) => s + x.c, 0)
        mkdirSync(dir, { recursive: true })
        const data: GithubCache = { user: USER, total, updated: new Date().toISOString(), days }
        writeFileSync(fileURLToPath(out), JSON.stringify(data) + '\n')
        logger.info(`${days.length} days, ${total} contributions (from ${source}) -> public/data/github.json`)
      },
    },
  }
}
