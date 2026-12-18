---
title: Frameonate
tagline: Feedback on the frame, not in the inbox.
summary: "Frame-accurate video review for editors and their clients: a reviewer types a 9-character code and pins notes to exact milliseconds, no account needed."
status: validating
year: 2026
period: Nov 2026
stack: [TypeScript, React, Hono, Cloudflare Workers]
topics: [Video, Developer tools]
links:
  live: https://frameonate.truckcoding.workers.dev
featured: false
order: 5
---

Frame-accurate video review for editors and their clients. An editor uploads a cut and creates share links. A reviewer opens a link, types the 9-character code, and watches and annotates, with no account.

Notes, ranges and drawings are stored against exact milliseconds, so "something is off around 0:12" becomes a pin on the frame. New versions ship on the same link.

The live site is a preview deployment, with a no-account demo at [/demo](https://frameonate.truckcoding.workers.dev/demo).
