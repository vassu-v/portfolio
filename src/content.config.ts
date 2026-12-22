// Content collections: one folder per item. content/posts/<slug>/post.md,
// content/projects/<slug>/project.md and content/highlights/<slug>/highlight.md, with that item's
// images in the same folder (see lib/media.ts). Plus content/about/about.md for the hero + About.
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
    /** the plain, descriptive title for search results and the browser tab; defaults to `title` */
    seoTitle: str.optional(),
    subtitle: str.default(''),
    /** one or two plain lines on what the post says; shown under the title, used as the meta
     *  description, RSS description and llms.txt line when set */
    summary: str.optional(),
    /** meta description; defaults to summary, then subtitle, then the first ~160 chars of the body */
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
    /** the browser-tab and search-result title; defaults to "<title> · <author>" */
    seoTitle: str.optional(),
    /** phrases people search for that the page really answers (structured data only) */
    keywords: strList.default([]),
    /** last real rewrite of the text; shown in the facts row and used as dateModified */
    updated: isoDate.optional(),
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
    /** `source`: a public page that proves the figure (stats labelled GitHub stars/forks default
     *  to the repo in links.source) */
    stats: z.array(z.object({ value: str, label: str, source: z.url().optional() })).default([]),
    images: z.array(z.object({ src: z.string(), alt: str.default(''), caption: str.default('') })).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    draft: z.boolean().default(false),
    /** one plain sentence: what it is, who it's for, one number from the page; shown under the
     *  title and used as the meta description when set */
    summary: str.optional(),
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

const highlights = defineCollection({
  loader: glob({ base: './content/highlights', pattern: '[^_]*/highlight.md', generateId: folderId }),
  schema: z.object({
    /** position on the home page, 1 = first */
    order: z.number().int().positive(),
    /** event or issuer, and when */
    meta: str,
    title: str.default(''),
    /** spans two grid columns on desktop */
    wide: z.boolean().default(false),
    /** where the card links: /projects/<slug>/, /blog/<slug>/ or a full URL */
    href: str.optional(),
    /** a big figure under the text */
    stat: str.optional(),
    /** several small figures side by side; `source` links a figure to its public proof */
    stats: z.array(z.object({ value: str, label: str, source: z.url().optional() })).default([]),
    /** a public page that backs the card up (event page, record, profile), shown as a small link;
     *  `sourceLabel` names it (default: the site's hostname) */
    source: z.url().optional(),
    sourceLabel: str.optional(),
    /** more public proof, each with its own label (a LinkedIn post, the GitHub repo) */
    sources: z.array(z.object({ url: z.url(), label: str })).default([]),
    /** an image file in the folder, shown as a tilted print */
    image: str.optional(),
    imageAlt: str.default(''),
    /** a recommendation card instead of a title + text */
    quote: z.object({ text: str, by: str, role: str }).optional(),
    draft: z.boolean().default(false),
  }),
})

/** content/about/about.md: the hero paragraph (frontmatter `hero`) and the About section (body). */
const about = defineCollection({
  loader: glob({ base: './content/about', pattern: 'about.md' }),
  schema: z.object({ hero: str }),
})

export const collections = { posts, projects, highlights, about }
