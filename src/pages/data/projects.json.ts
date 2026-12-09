// OWNER: projects. Public project list (was public/data/projects.json), same shape as before.
import { getProjects } from '../../lib/content'

export async function GET() {
  const projects = (await getProjects()).filter(p => !p.draft).map(p => ({
    slug: p.slug, title: p.title, tagline: p.tagline, question: p.question, year: p.year, period: p.period, role: p.role, status: p.status,
    stack: p.stack, topics: p.topics, links: p.links, stats: p.stats, cover: p.images[0] || null, images: p.images,
    featured: p.featured, order: p.order, url: p.url,
  }))
  return new Response(JSON.stringify(projects, null, 2) + '\n', { headers: { 'Content-Type': 'application/json' } })
}
