# BRRRZ — run it and put it live

The site is a React (Vite) front end served by a small Express server (`site/server`).
The server also answers `/api/menu`, `/api/cart` and `/api/signup` (cart checkout and the
waiver form), so host it somewhere that runs Node, not a static-only host.

`site/dist/` in this zip is already built, so step 3 is optional.

## Run it on your computer
Needs Node 20 or newer (https://nodejs.org).

```
cd site
npm install
npm run build        # optional: dist/ is included
npm start            # http://localhost:8790
```

## Put it live — Render (free, easiest)
1. Make a free account at https://render.com and a free GitHub account.
2. Create a new GitHub repository and upload the contents of this zip to it
   (GitHub: "Add file > Upload files", or `git push`).
3. In Render: **New > Blueprint**, pick the repository. `render.yaml` sets everything:
   root `site`, build `npm ci && npm run build`, start `npm start`.
4. Render gives you a URL like `https://brrrz.onrender.com`. Add your own domain under
   Settings > Custom Domains.

Manual setup instead of the blueprint: New > Web Service, Root Directory `site`,
Build `npm ci && npm run build`, Start `npm start`, Node 22.

## Other Node hosts
Railway, Fly.io, a VPS: same three things — root `site`, build `npm ci && npm run build`,
start `npm start`. The server listens on `$PORT` (default 8790).

## Things to know before going public
- Waiver sign-ups are saved to `site/server/data/signups.json`. On free hosts the disk is
  wiped on every redeploy/restart; connect a database before relying on it.
- Prices in `site/src/content.js` are sample values; confirm them.
- The renders show a real third-party rum label on the mini bottle; make sure you have the
  right to use that brand before publishing commercially.

## What is in this zip
- `site/` — the website (source, `dist/` build, server, tests). `npm test` runs 22 tests.
- `blender/` — the Blender 5.2 Cycles scripts that render the pouch and toppings
  (`render_seq.sh`, `render_tops.sh`, `resume.sh`) and their CC0 textures.
  Raw PNG renders are not included (large); the web-ready frames are in `site/public/media/`.
- `DESIGN.md`, `NOTES.md`, `docs/` — design notes, plan, working notes.
