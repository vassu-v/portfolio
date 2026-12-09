// OWNER: blog. Full-text index the blog search loads on first focus: [{ slug, text }].
import { getPosts } from '../../lib/content'

export async function GET() {
  const posts = await getPosts()
  return new Response(JSON.stringify(posts.map(p => ({ slug: p.slug, text: p.text }))), { headers: { 'Content-Type': 'application/json' } })
}
