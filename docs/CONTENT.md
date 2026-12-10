# Writing posts and adding projects

The one guide for adding content, for people and for any AI model. The rules here are also enforced
by code (`scripts/content-check.mjs`): if this page and the check disagree, the check wins, and a
build with a content error does not deploy.

## Where things live

```
content/
  posts/
    why-i-build/            <- folder name = the URL: /blog/why-i-build/
      post.md               <- the post (frontmatter + Markdown)
      cover.webp            <- its images, right next to it
  projects/
    buy4chai/               <- /projects/buy4chai/
      project.md
      buy4chai_live.webp
```

- One folder per post or project. Folder names: lowercase words with dashes.
- A folder starting with `_` is ignored (scratch space).
- Images: png, jpg, webp, gif or avif, any size. The build makes the web copies (WebP, max 1600px
  wide, plus a small square thumbnail) in `public/media/`. Never put content images in `public/`.
- In the `.md`, refer to an image by its file name only: `hero: cover.jpg`, `![alt](diagram.png)`.

## Add a post

1. `npm run new:post -- "The title"` creates `content/posts/the-title/post.md` as a draft.
2. Put the cover image and any other images in that folder.
3. Fill every `TODO`: subtitle, tags, heroAlt, the body.
4. `npm run dev` and open `/blog/the-title/` (drafts show in dev).
5. Set `draft: false`, run `npm run check:content`, fix anything it reports.
6. Commit the folder and push. The site rebuilds and goes live in about a minute.

A post that lives on Medium or LinkedIn: add `external: <url>` (and `platform: Medium` if the
hostname isn't enough). Paste the opening of the post as the body: the page shows it with a link out.

## Add a project

1. `npm run new:project -- "Name"`.
2. Screenshots into the folder, listed under `images:` with `alt` (the first three show when the
   project's home-page row is hovered).
3. Fill the TODOs. `question` is the line shown under the name on the home page.
4. To put it on the home page's Work list, add:
   ```yaml
   home:
     order: 3          # 1 = first. No two projects may share a number.
     side: "2★ · 2026" # small grey note next to the name
     links: [live]     # optional: which of `links` to show there (default: all)
   ```
5. `draft: false`, `npm run check:content`, commit, push.

## Add a highlight (home page Highlights grid)

Make `content/highlights/<name>/highlight.md` (copy any existing one), put its photo beside it:

```yaml
---
order: 3                     # position, 1 = first; no two the same
meta: India Innovates · Mar 2026   # event or issuer, and when
title: National semi-finalist
wide: true                   # optional: spans two columns
href: /projects/sarkarsathi/ # optional: where the card links
stat: Top 1,000 of 26,000+   # optional: a big figure
stats:                       # optional: small figures side by side
  - { value: "1,500+", label: on LinkedIn }
image: photo.webp            # optional: a file in this folder
imageAlt: What the photo shows
---
The card text, one or two sentences.
```

A recommendation uses `quote: { text, by, role }` instead of title and text.

## The hero paragraph and the About section

`content/about/about.md`. `hero:` is the paragraph under "Hi, I'm Shorya.": about you, no project
names (the check refuses them there). `{age}` and `{years}` (years since you started at 14) update by
themselves on every visit. The body is the About section further down the home page: personality
first, projects linked by name.

## The résumé

The Résumé button opens `public/resume.pdf`. Either replace that file with any PDF, or edit
`src/pages/resume.astro` (it reads experience and projects from the same data) and run
`npm run build:resume` with the dev server running to print it again.

## What the check refuses (build stops)

- missing title; missing subtitle (posts) or tagline (projects): they are the Google and
  link-preview descriptions
- a date that isn't `YYYY-MM-DD`, or a future date on a non-draft post
- an image file that isn't in the folder, or an image without alt text (`heroAlt`, `alt:`, `![alt](..)`)
- `<img>` tags in Markdown (use `![alt](file)`)
- a link to `/blog/<x>/` or `/projects/<x>/` that doesn't exist; `project:` naming a missing project
- `TODO` left anywhere in a published item
- two posts with the same title; two projects with the same `home.order`; a draft on the home page;
  `home:` without a `question`; `home.links` naming a link that isn't set
- banned facts: "Figma", phone numbers, a grade/class, plus private terms from `CONTENT_BANNED` /
  `content/.banned` (git-ignored, never commit it)

Drafts (`draft: true`) get the same checks as warnings only: they are never built for the live site.

## What updates by itself

Blog index, post pages, tag pages, RSS feed, search index, sitemap, robots.txt, llms.txt, link
previews, structured data for Google (lib/seo.ts), the home Writing list (newest four), the home Work
rows (`home:` blocks), Highlights, the Writing reading panel (the post's opening ~70 words), and
machine mode's text.

## Not content (edit the data files)

- Experience: `src/data/experience.ts` (also feeds machine mode and llms.txt) · Stack: `src/data/stack.ts`
- Email, booking link, site URL: `src/data/site.ts`

## Facts (never break)

No school name, grade or age text anywhere. No Figma in the stack. Open for freelance work. No phone
number in anything public.
