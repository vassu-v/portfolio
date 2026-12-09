# shoryavardhaan.vercel.app

Personal site of Shoryavardhaan, student developer from Kolkata. Astro + TypeScript (React available for islands).

```
npm install
npm run dev            # http://localhost:4321
npm run build          # astro check + static build into dist/ (refreshes public/data/github.json; skip with SKIP_GITHUB_CACHE=1 or --skip-github-cache)
npm run compare -- /blog/ --full    # pixel diff against the old site on :5173 (see scripts/compare.mjs)
```

- Pages: `src/pages/` (home `index.astro`, `blog/**`, `projects/**`, `data/*.json`).
- Content: Markdown in `src/content/posts` and `src/content/projects`, schemas in `src/content.config.ts`,
  derived fields (urls, reading time, toc, related) in `src/lib/content.ts`. Drafts: `SHOW_DRAFTS=1`.
- Markdown pipeline (containers, definition lists, anchors, figures, code blocks, footnotes): `src/lib/markdown/`.
- Shell: `src/layouts/Base.astro` (head, theme, CRT, cursor) and `src/layouts/Page.astro` (blog/projects).
- Styles: `src/styles/base.css` (shared), `home.css`, `pages.css`. Client modules: `src/lib/*.ts`.

Design research behind the redesign is in `docs/minimal-redesign/`.
