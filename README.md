# shoryavardhaan.vercel.app

Personal site of Shoryavardhaan, student developer from Kolkata.

```
npm install
npm run dev          # http://localhost:5173
npm run build:blog   # regenerate public/blog from data/blog.js
npm run build        # static build into dist/
```

The site is one file, `index.html` (plain HTML/CSS/JS, no framework). Posts live in `data/blog.js`. Design research behind the redesign is in `docs/minimal-redesign/`.

`curl shoryavardhaan.vercel.app` returns a terminal version of the site (`api/cli.py`).
