// OWNER: blog. Public post list (was public/data/posts.json), same shape as before.
import { getPosts } from '../../lib/content'

export async function GET() {
  const posts = (await getPosts()).filter(p => !p.draft).map(p => ({
    slug: p.slug, title: p.title, subtitle: p.subtitle, summary: p.summary, date: p.date, dateLabel: p.dateLabel, category: p.category, tags: p.tags,
    url: p.url, readMinutes: p.readMinutes, hero: p.hero, heroAlt: p.heroAlt, external: p.external, platform: p.external ? p.platform : null, featured: p.featured,
  }))
  return new Response(JSON.stringify(posts, null, 2) + '\n', { headers: { 'Content-Type': 'application/json' } })
}
