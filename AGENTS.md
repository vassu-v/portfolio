# Instructions for AI coding agents

Read `CLAUDE.md` (stack, structure, design rules, git rules) before changing anything.

Adding or editing a blog post or project: follow `docs/CONTENT.md` step by step. Before every
commit that touches `content/`, run `npm run check:content` and fix every error it prints. Never
hand-edit `public/media/` (generated) and never hand-write a list of projects or posts anywhere: the
pages read the content folders.

Never push to or merge into `main`. Never push without the owner's explicit go-ahead. No co-author
trailers in commits.
