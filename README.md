# jake.ie

My personal site: [jake.ie](https://jake.ie). Next.js 16 (App Router) with
Tailwind, running on [Fly.io](https://fly.io) as a small Node server (`Dockerfile`,
`fly.toml`). A push to `master` builds the image on GitHub Actions and deploys it
(`.github/workflows/deploy.yml`).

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
| `src/app/irish-rail-status/` | Irish Rail punctuality page, plus its share image (`card/`) |
| `src/app/bank-holiday/` | Countdown to the next Irish bank holiday (`/bank-holiday`) |
| `public/earth/index.html` | Earth Loading Screen (`/earth`): Wikipedia photos and captions with generated music; one static file, served by a rewrite in `next.config.ts` |
| `src/app/email/` | Contact page (`/email`), linked from the footer |
| `src/app/not-found.tsx` | 404 page, with a flag quiz (`emoji-flags`) |
| `components/` | Header, footer, home page parts, the status page's view and data |
| `src/app/globals.css` | Colours (dark only) and the status page's styles |

## /trains and /irish-rail-status

The live train map is its own app ([train-tracker](https://github.com/jake-mcdermott/train-tracker)),
deployed to Fly.io separately. This site forwards `/trains` and `/trains/*` to it
(`rewrites` in `next.config.ts`), so visitors stay on jake.ie.

`/irish-rail-status` reads the map's recorded stats from `TRAINS_API`
(`https://jake-trains.fly.dev`, set in `fly.toml`) and regenerates every 15
minutes. Unset, as in the CI build, it uses `https://jake.ie`.
