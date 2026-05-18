# CAT Prep Tracker

A shared study tracker for two CAT aspirants: log hours per topic (VARC, DILR, QA), compare progress, post daily section updates, fetch prep links from Aeon & other sites, and track DILR sets/confidence in depth.

## Features

| Feature | Description |
|---------|-------------|
| **Study sessions** | Hours per CAT topic, notes, sync between partners |
| **DILR progress** | Sets completed, confidence (1–5), accuracy % per DILR topic |
| **Daily self-update** | Log which section you focused on today + goals met |
| **Resource links** | Server fetches links from Aeon, 2IIM, Cracku, CATKing, etc. |
| **Profiles** | Each person picks their slot once; edits **only their own name** |
| **Overview & compare** | Totals, averages, streaks, side-by-side topic breakdown |

## Quick start

```bash
npm install
npm run dev
```

Open **http://localhost:5173**

1. Choose **who you are** (first visit only)
2. Set your name under **Profile**
3. Log sessions, daily updates, and browse **Resources**

## Production / hosting

```bash
npm run build
npm start
```

Default port: **8080** (override with `PORT`).

See [docs/RAILWAY.md](docs/RAILWAY.md) (Railway step-by-step), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Where data is stored

| Location | What |
|----------|------|
| `server/data/tracker.json` | Shared truth: users, sessions, daily updates |
| `server/data/resources-cache.json` | Cached links from prep sites (24h TTL) |
| Browser `localStorage` | Offline cache + your identity (`you` / `friend`) |

**Important:** Mount a **persistent volume** at `DATA_DIR` when hosting (see deployment doc).

## Project structure

```
cat-prep-tracker/
├── src/                 # React frontend
├── server/
│   ├── index.mjs        # API + static hosting
│   ├── link-fetcher.mjs # Fetches links from configured sites
│   └── data/
│       ├── tracker.json
│       ├── sources.json # Sites to scrape for links
│       └── resources-cache.json
├── docs/                # Architecture & deployment
├── Dockerfile
└── package.json
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite + API (development) |
| `npm run build` | Typecheck + production bundle |
| `npm start` | Serve app + API (production) |
| `npm run preview` | Build then start |

## Adding prep sites

Edit `server/data/sources.json` — add URL, section (`varc` | `dilr` | `qa`), and `linkPattern` to filter links.

## License

MIT — see [LICENSE](LICENSE).
