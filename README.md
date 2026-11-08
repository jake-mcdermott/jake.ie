# jake.ie

My personal site: [jake.ie](https://jake.ie). Next.js (App Router) with
Tailwind, deployed on Vercel from this repo.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## What's here

| Path | What |
| --- | --- |
| `src/app/page.tsx` | Home page |
| `src/app/cv/` | CV page (`/cv`); the PDF is `public/cv.pdf` |
| `src/app/not-found.tsx` | 404 page, with a flag quiz (`emoji-flags`) |
| `components/` | Header, footer, theme toggle, home page parts |
| `src/app/globals.css` | Themes: dark "Leitrim" (default) and light "Sakura" |

## /trains

The live train map isn't part of this app. It runs on Fly.io as
`jake-trains` (repo: `train-tracker`), and `next.config.ts` rewrites
`/trains` and `/trains/:path*` to it (`TRAINS_ORIGIN`, default
`https://jake-trains.fly.dev`), so visitors stay on jake.ie.

## Archived

The old per-capita crime map (`/crime`, taken down October 2026) lives in
`~/Projects/jake-ie-archive/crime-map`, with notes on bringing it back.
