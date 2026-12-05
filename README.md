# jake.ie

My personal site: [jake.ie](https://jake.ie). Next.js (App Router) with
Tailwind, running as a container on a Hetzner server (repo `infra`).
A push to `main` builds the image and deploys it (`.github/workflows/deploy.yml`).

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

The live train map isn't part of this app. It's its own container
(repo: `train-tracker`) on the same server, and Caddy sends `/trains` and
`/trains/*` to it directly, so visitors stay on jake.ie.

`/irish-rail-status` reads the map's stats from `TRAINS_API`: on the server
that's `http://trains:8080` (the containers' private network). Unset, as in
the CI build, it's `https://jake.ie`.
