# AGENTS.md

Guide for AI coding agents (and humans) working on **artyomg.com**, the personal portfolio of Artyom Gabtraupov (CS at the University of Waterloo). It assumes you know nothing about the project.

The human-facing overview is in `README.md`. This file covers what an agent needs to change things safely.

## What this is

The site has five pages:

- `/`: landing page with a particle background and a typed tagline.
- `/projects`: a gallery of project cards, filterable by category.
- `/project?id=<slug>`: one project's write-up, rendered from Markdown.
- `/contact`: a contact form that sends email through EmailJS.
- `/waterloo-cs-ring`: the Waterloo CS webring page.

Most changes are content: adding or editing a project, its write-up or its thumbnail. Code changes are rarer.

- Repo: `https://github.com/Artyom-G/artyomg.com_next`, default branch `main`.
- Live site: `https://artyomg.com`.

## Layout

The repo is two separate apps with no shared code or root `package.json`.

```text
frontend/   Next.js app, exported as static files to frontend/out
backend/    Express API that serves project data, Markdown write-ups and thumbnails
scripts/    rename_data.py, which normalises data file names
```

### Frontend (`frontend/`)

- Uses Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, tsParticles, react-markdown with rehype-raw, lucide-react and react-icons.
- **Static export:** `next.config.ts` sets `output: "export"`, `distDir: "out"` and `trailingSlash: true`. So:
  - There are no server components that fetch data, no API routes, no middleware and no dynamic `[param]` routes.
  - Every page is a client component (`"use client"`) that fetches from the backend in the browser.
  - That is why a project page is `/project?id=...` rather than `/project/[id]`.
- Pages live in `src/app/<route>/page.tsx`. Shared UI lives in `src/components/`. Particle presets and logos are in `src/assets/`.
- Import aliases: `@/*` → `src/*` and `@assets/*` → `src/assets/*`.
- Theme colours are CSS variables in `src/app/globals.css`. It is a dark green theme; the background is `#13211b`. The fonts are Inter for body text and Playfair Display for headings, through the `serif` class.
- **Read `frontend/AGENTS.md` before writing frontend code.** `next dev` writes that file. It warns that this version of Next.js differs from what you may know, and tells you to check the docs in `frontend/node_modules/next/dist/docs/`. Leave it as is, and commit it if `next dev` changes it.

### Backend (`backend/`)

- Express 5 using ES modules (`"type": "module"`). Its only dependencies are `express`, `cors` and `dotenv`.
- `server.js` sets up the app in this order:
  1. `trust proxy`;
  2. the rate limiter;
  3. CORS for the `FRONTEND` origin;
  4. static thumbnails at `/projects/thumbnails`;
  5. the routes in `routes/projects.js`.
- `controllers/projectsController.js` reads `data/projects.json` **once at startup**. **Restart the backend after editing that file.**
- Routes:
  - `GET /projects/get_all_project_cards`: every card, with a `thumbnail` URL added.
  - `GET /projects/get_project_card/:title`: one card.
  - `GET /projects/get_project_markdown/:title`: the write-up. This only serves files for projects listed in `projects.json`, which blocks path traversal like `../../README`. Keep that check.
- `middleware/rateLimit.js` is an in-memory limit per IP, with no dependencies.
  - The default is 300 requests a minute, set by `RATE_LIMIT_PER_MINUTE`. A projects page load is about 25 requests.
  - It uses `req.ip`, so it relies on `app.set("trust proxy", TRUST_PROXY_HOPS ?? 1)` in `server.js`.

## Data model: projects

Everything about a project hangs off its **title**.

1. **`backend/data/projects.json`** is an array of cards:

   ```json
   {
       "title": "Chord-It",
       "filters": ["Web"],
       "tags": ["Guitar", "Music", "Web Audio"],
       "link": "https://chord-it.artyomg.com"
   }
   ```

   - **Array order is display order** on `/projects`. There is no priority field. To move a project up or down, move its object in the array. Featured and research work sits near the top.
   - `filters` become the filter chips. The current set is AI, Featured, Firmware, GameDev, Infrastructure, Mobile, Research and Web. Reuse these rather than inventing near-duplicates. A new filter only appears if some project uses it.
   - `tags` are the smaller badges. `link` is the "Visit project" button, usually GitHub, a live site or a paper.
   - The file uses 4-space indentation. Keep the existing formatting and make only the change you need.
2. **The slug** comes from `formatTitle(title) = title.toLowerCase().replace(/\s+/g, "_")`. Only whitespace changes; hyphens and dots stay.
   - "Rats and Shells" → `rats_and_shells`
   - "Chord-It" → `chord-it`
   - "willchai.com" → `willchai.com`

   The same function is in the backend controller and in `frontend/src/app/projects/page.tsx`. If you change it, change both.
3. **`backend/data/markdown/<slug>.md`** is the write-up.
4. **`backend/data/thumbnails/<slug>.jpg`** is the card and banner image. It must be a `.jpg`. Write-ups use roughly 1100×660 images.

If a file name doesn't match the slug, the page shows no write-up or a broken image. `python3 scripts/rename_data.py`, run from `scripts/`, lowercases names and replaces spaces with underscores.

### Writing a project write-up

- Look at a few existing files in `backend/data/markdown/` and match their tone. They are written in the first person by Artyom, and are plain and friendly.
- Most start with `<title>Name | Portfolio of Artyom Gabtraupov</title>`, then use `#` headings such as "Project Overview", "Key Features" or "Technologies Used", and "Try Me".
- Raw HTML is allowed through rehype-raw. These custom tags exist:

  ```html
  <youtube embedid="VIDEO_ID"></youtube>
  <picture src="https://..." alt="..."></picture>
  <div><embed src="https://..." width="1000" height="900" scrolling='yes'></embed></div>
  ```

  `<embed>` becomes an iframe behind a "Click to Interact" overlay. On small screens it is replaced with a notice. Live projects (itch.io games, Chord-It, EcoSim) are embedded this way.
- **Never invent facts about Artyom:** results, collaborators, dates, employers or awards. Ask if you don't know. In the past a collaborator's name had to be removed from a page, and a whole research page was reverted. Get content confirmed rather than guessed.

## Running locally

Each app needs Node.js 20 or newer. Run them in two terminals.

```bash
cd backend && npm install && cp .env.example .env   # set PORT=8000, FRONTEND=http://localhost:3000
node server.js
```

```bash
cd frontend && npm install && cp .env.example .env.local   # set NEXT_PUBLIC_BACKEND_API=http://localhost:8000
npm run dev
```

Then open http://localhost:3000.

- The EmailJS variables are only needed for the contact form.
- `NEXT_PUBLIC_*` values are baked in at build time. Never put secrets in them.
- `.env` and `.env*.local` files are gitignored. Don't commit them.

## Checking your changes

There are no automated tests. `npm run lint` exists, but `frontend/eslint.config.mjs` ignores `src/**`, so it checks almost nothing.

1. **Data changes.** Run this from the repo root. It checks that every project has its write-up and thumbnail, and finds orphaned files:

   ```bash
   node -e "
   const fs=require('fs'),p='backend/data/';const d=JSON.parse(fs.readFileSync(p+'projects.json','utf8'));
   const slug=t=>t.toLowerCase().replace(/\s+/g,'_');let bad=0;const s=new Set(d.map(x=>slug(x.title)));
   d.forEach(x=>{['title','filters','tags','link'].forEach(k=>{if(!(k in x)){bad++;console.log('missing',k,'in',x.title)}});
     if(!fs.existsSync(p+'markdown/'+slug(x.title)+'.md')){bad++;console.log('no markdown for',x.title)}
     if(!fs.existsSync(p+'thumbnails/'+slug(x.title)+'.jpg')){bad++;console.log('no thumbnail for',x.title)}});
   for(const [dir,ext] of [['markdown','.md'],['thumbnails','.jpg']])fs.readdirSync(p+dir).forEach(f=>{if(!s.has(f.slice(0,-ext.length))){bad++;console.log('orphan',dir+'/'+f)}});
   console.log(bad?bad+' problem(s)':d.length+' projects OK')"
   ```

2. **Frontend changes.** Run `cd frontend && npm run build`. It type-checks and must finish without errors. Then click through the pages you touched with the backend running, and check the browser console. Check the layout at phone width (about 375 px) too: phones get a bottom tab bar instead of the top nav.
3. **Backend changes.** Start the server and `curl` the routes, for example `curl -i localhost:8000/projects/get_project_markdown/chord-it`.

## Deploying

- **Frontend:** `cd frontend && npm run build`, then the static files in `frontend/out/` go to a static host.
- **Backend:** runs on its own with `node server.js`, with `FRONTEND` set to `https://artyomg.com`.

The hosting itself isn't configured in this repo. Changes go live when the owner redeploys. Don't assume a merge to `main` is live.

## Git workflow and conventions

- Changes usually go through a pull request from a branch named `feat/...`, `fix/...`, `chore/...` or `revert/...`, and are merged into `main` with a merge commit.
- Commit messages are short, plain English and in the imperative: "Add Prime Suspects project", "Center the Waterloo CS webring crest inside its button". Keep each commit focused.
- Commit, push, open PRs or merge only when the owner asks.
- Frontend code style: TypeScript function components, 4-space indentation, Tailwind utility classes inline, double quotes.
- Backend code style: ES module imports, 4-space indentation, double quotes.
- Keep dependencies minimal. Don't add a package for something a few lines of code can do. The rate limiter was written by hand for this reason.

## Related repos

Some projects on the site have their own repos. Changing them doesn't change this site.

- **Chord-It** (`Artyom-G/chord-it`) is a static guitar chord switching game, embedded from `https://chord-it.artyomg.com`.
- **Prime Suspects** is a separate multiplayer game.
