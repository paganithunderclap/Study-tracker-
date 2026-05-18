# Architecture

## System overview

```mermaid
flowchart TB
  subgraph clients [Browsers]
    A[Student A]
    B[Student B]
  end

  subgraph frontend [Frontend - React SPA]
    UI[UI Components]
    ID[useIdentity - local profile]
    TR[useTracker - state + sync]
    LS[(localStorage)]
    UI --> TR
    TR --> LS
    ID --> LS
  end

  subgraph backend [Backend - Node Express]
    API["/api/state"]
    RES["/api/resources/:section"]
    STATIC[dist/ static files]
    FILE[(tracker.json)]
    CACHE[(resources-cache.json)]
    SRC[sources.json]
    FETCH[link-fetcher.mjs]
    API --> FILE
    RES --> FETCH
    FETCH --> SRC
    FETCH --> CACHE
  end

  A --> UI
  B --> UI
  TR -->|GET/PUT /api/state| API
  UI -->|GET /api/resources| RES
  clients --> STATIC
```

## Layers

### 1. Frontend (`src/`)

| Module | Responsibility |
|--------|----------------|
| `App.tsx` | Routing (tabs), layout, sync controls |
| `hooks/useIdentity.ts` | Which user this device represents (`you` \| `friend`) |
| `hooks/useTracker.ts` | Load/merge/save `TrackerState`, sync to server |
| `components/*` | UI panels (overview, DILR, daily, resources, profile) |
| `data/topics.ts` | CAT syllabus: VARC / DILR / QA topics |
| `utils/stats.ts` | Hours, averages, streaks |
| `utils/dilrStats.ts` | DILR-specific: sets, confidence, topic coverage |

### 2. Backend (`server/`)

| Module | Responsibility |
|--------|----------------|
| `index.mjs` | HTTP server, API routes, serves `dist/` in production |
| `link-fetcher.mjs` | Fetches HTML from configured sites, extracts `<a href>` links |
| `data/tracker.json` | Persistent application state |
| `data/sources.json` | List of prep site URLs per section |
| `data/resources-cache.json` | 24-hour cache of extracted links |

### 3. Development vs production

| Mode | Frontend | Backend |
|------|----------|---------|
| **Dev** | Vite `:5173` | API only `:3847` (`API_ONLY=1`) |
| **Prod** | Built into `dist/` | Single server `:PORT` serves static + API |

## Data model

See [DATA_MODEL.md](./DATA_MODEL.md).

## Sync strategy

1. On load: `GET /api/state` → merge with localStorage (union by `id`, newest `createdAt` wins).
2. On change: update localStorage immediately, debounce `PUT /api/state` (800ms).
3. **Source of truth when hosted:** `tracker.json` on the server.

## Resource link extraction

1. Client calls `GET /api/resources/:section?refresh=1` (optional refresh).
2. Server reads `sources.json` for that section.
3. For each source URL: `fetch` HTML → regex extract links matching `linkPattern`.
4. Dedupe, cap at 40 links, cache in `resources-cache.json` for 24h.

**Note:** Some sites block bots or change layout; curated `sources.json` can be updated without code changes.

## Identity model

- Two logical users: `you` and `friend` (fixed slots in shared state).
- Each **device** stores `cat-prep-my-user-id` in localStorage.
- **Profile** tab: only the logged-in slot can rename themselves.
- Partner’s name is read-only on your device (they edit on theirs).

## Security considerations (current)

- No authentication — suitable for a private URL between two trusted people.
- CORS enabled for development flexibility.
- For public deployment: add auth (e.g. shared password, OAuth) before exposing widely.

## Future improvements

- PostgreSQL / SQLite instead of JSON file
- Per-user auth and more than two students
- Webhook/cron for daily resource refresh
- Push notifications for daily update reminders
