// Content collections: one folder per item. content/posts/<slug>/post.md and
// content/projects/<slug>/project.md, with that item's images in the same folder (see lib/media.ts).
// The folder name is the URL slug. A folder named `_something` is ignored.
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/** "a" | ["a","b"] | undefined -> string[] */
const strList = z.preprocess(v => (v == null ? [] : Array.isArray(v) ? v.map(String) : [String(v)]), z.array(z.string()))
/** YAML dates arrive as Date (or string); keep them as "YYYY-MM-DD" strings like the old build. */
const isoDate = z.preprocess(
  v => (v instanceof Date ? v.toISOString().slice(0, 10) : v == null ? v : String(v).slice(0, 10)),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
)
const str = z.preprocess(v => (v == null ? v : String(v)), z.string())
/** content/posts/<slug>/post.md -> "<slug>" */
const folderId = ({ entry }: { entry: string }): string => entry.split('/')[0]!

const posts = defineCollection({
  loader: glob({ base: './content/posts', pattern: '[^_]*/post.md', generateId: folderId }),
  schema: z.object({
    title: str,
    subtitle: str.default(''),
    /** meta description; defaults to subtitle, then the first ~160 chars of the body */
    description: str.optional(),
    date: isoDate,
    /** 'month' shows "Oct 2026" instead of "17 Oct 2026" */
    datePrecision: z.enum(['day', 'month']).default('day'),
    updated: isoDate.optional(),
    category: str.default('Notes'),
    tags: strList.default([]),
    hero: str.nullable().default(null),
    heroAlt: str.default(''),
    heroCaption: str.default(''),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    /** canonical copy lives elsewhere (Medium, LinkedIn); the page shows an excerpt + link */
    external: z.url().nullable().default(null),
    /** label for `external`; defaults to its hostname */
    platform: str.nullable().default(null),
    /** slug of a project in src/content/projects this post is about */
    project: str.nullable().default(null),
    keywords: strList.default([]),
    /** override the computed reading time (words / 220) */
    readMinutes: z.coerce.number().int().positive().optional(),
    /** force the contents sidebar on/off (default: >= 3 h2s and > 700 words) */
    toc: z.boolean().optional(),
  }),
})

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: '[^_]*/project.md', generateId: folderId }),
  schema: z.object({
    title: str,
    tagline: str.default(''),
    question: str.default(''),
    year: str.nullable().default(null),
    period: str.nullable().default(null),
    role: str.nullable().default(null),
    /** shipped | wip | parked (anything else is shown as written) */
    status: z.union([z.enum(['shipped', 'wip', 'parked', 'paused', 'validating', 'personal']), z.string()]).nullable().default(null),
    license: str.nullable().default(null),
    stack: strList.default([]),
    topics: strList.default([]),
    links: z.object({ live: z.url().optional(), source: z.url().optional(), paper: z.url().optional() }).default({}),
    stats: z.array(z.object({ value: str, label: str })).default([]),
    images: z.array(z.object({ src: z.string(), alt: str.default(''), caption: str.default('') })).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    draft: z.boolean().default(false),
    description: str.optional(),
    /** on the home page's Work list: position (1 = first), the small grey side note, and which
     *  links to show there (default: all of `links`). The hover fan shows the first three `images`. */
    home: z.object({
      order: z.number().int().positive(),
      side: str.default(''),
      links: z.array(z.enum(['live', 'source', 'paper'])).optional(),
    }).nullable().default(null),
  }),
})

export const collections = { posts, projects }
