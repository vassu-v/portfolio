#!/usr/bin/env node
// Start a new post or project with every field in place.
//
//   npm run new:post -- "Why I build in public"
//   npm run new:project -- "Buy4Chai"
//
// Creates content/posts/<slug>/post.md (or content/projects/<slug>/project.md) as a draft, with
// TODO markers where you have to write something. Put the images in that same folder and refer to
// them by file name. Drafts are shown by `npm run dev` but never built for the live site; set
// draft: false when it's ready, and the content check then refuses any TODO that's left.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const [kind, ...words] = process.argv.slice(2)
const title = words.join(' ').trim()
if (!['post', 'project'].includes(kind) || !title) {
  console.log('usage: npm run new:post -- "Title"   |   npm run new:project -- "Name"')
  process.exit(1)
}
const slug = title.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '')
const dir = join(ROOT, 'content', kind + 's', slug)
const file = join(dir, kind + '.md')
if (existsSync(file)) { console.log(`already exists: content/${kind}s/${slug}/${kind}.md`); process.exit(1) }
const today = new Date().toISOString().slice(0, 10)
const q = s => JSON.stringify(s)

const post = `---
title: ${q(title)}
subtitle: "TODO one or two sentences: shown under the title, in Google and in link previews"
date: ${today}
# datePrecision: month        # show "Oct 2026" instead of "17 Oct 2026"
category: Notes
tags: [TODO]
hero: cover.jpg               # the image file in this folder (any of png, jpg, webp, gif)
heroAlt: "TODO describe the cover image for people who can't see it"
draft: true                   # set to false to publish
# external: https://medium.com/...   # if the full post lives on Medium/LinkedIn
# project: buy4chai           # a project folder this post is about
---

TODO write the post. Markdown: ## headings, **bold**, [links](https://example.com).

Images from this folder: ![what the image shows](diagram.png)

::: pull
A line worth pulling out.
:::
`

const project = `---
title: ${q(title)}
tagline: "TODO one line: what it is (shown on /projects/, in Google and in link previews)"
question: "TODO the question it answers, e.g. How do Indian devs get paid when Stripe says no?"
year: ${today.slice(0, 4)}
status: wip                   # shipped | wip | parked | paused | validating | personal
role: Solo build
stack: [TODO]
topics: [TODO]
links:
  # live: https://...
  # source: https://github.com/vassu-v/...
  # paper: https://...
images:                       # files in this folder; the first three show on home-page hover
  # - src: screenshot.png
  #   alt: What the screenshot shows
  #   caption: Optional caption
draft: true                   # set to false to publish
# home:                       # uncomment to put it on the home page's Work list
#   order: 7                  # 1 = first; must not clash with another project
#   side: "2026"              # the small grey note next to the name
---

## The problem

TODO

## What I built

TODO

## What happened

TODO
`

mkdirSync(dir, { recursive: true })
writeFileSync(file, kind === 'post' ? post : project)
console.log(`created content/${kind}s/${slug}/${kind}.md`)
console.log(`put its images in content/${kind}s/${slug}/ and refer to them by file name`)
console.log(`preview: npm run dev, then http://localhost:4321/${kind === 'post' ? 'blog' : 'projects'}/${slug}/  (drafts show in dev)`)
