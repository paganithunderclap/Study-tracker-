# Deploy to Railway

Step-by-step guide to host the CAT Prep Tracker on [Railway](https://railway.app).

## Prerequisites

- Code pushed to GitHub: [Study-tracker-](https://github.com/paganithunderclap/Study-tracker-)
- Railway account (sign in with GitHub)

---

## Step 1 — New project

1. Go to [railway.app](https://railway.app) → **New Project**
2. Choose **Deploy from GitHub repo**
3. Select **paganithunderclap/Study-tracker-**
4. Railway detects Node.js automatically

---

## Step 2 — Build settings

Railway reads `railway.toml` in the repo:

| Setting | Value |
|---------|--------|
| Build | `npm install && npm run build` |
| Start | `npm start` |
| Health check | `/api/health` |

No changes needed if `railway.toml` is present.

---

## Step 3 — Environment variables

In your Railway service → **Variables**:

| Variable | Value |
|----------|--------|
| `PORT` | (Railway sets this automatically — do not override) |
| `DATA_DIR` | `/data` |
| `NODE_ENV` | `production` |

---

## Step 4 — Persistent volume (required)

Without a volume, study data is **lost on every redeploy**.

**Do not use `VOLUME` in Dockerfile** — Railway rejects it. Use the dashboard instead.

1. Service → **Volumes** → **Add Volume**
2. Mount path: `/data`
3. Size: 1 GB is enough
4. Ensure `DATA_DIR=/data` is set (Step 3)

Your `tracker.json` will live at `/data/tracker.json`.

---

## Step 5 — Generate domain

1. Service → **Settings** → **Networking**
2. Click **Generate Domain**
3. You get a URL like: `https://study-tracker-production-xxxx.up.railway.app`

Share this URL with your study partner.

---

## Step 6 — Verify

1. Open your Railway URL in the browser
2. Pick your profile on the landing page
3. Log a test session → **Push sync** or wait for auto-sync
4. Open the same URL on your friend’s phone (same Wi‑Fi or mobile data)
5. They pick their profile → **Refresh** → they should see your session

Health check: `https://YOUR-URL.up.railway.app/api/health`

---

## Redeploy after code changes

Push to GitHub `main` — Railway auto-deploys if connected.

Or manually: Railway dashboard → **Deploy** → **Redeploy**.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Data disappears | Add volume at `/data`, set `DATA_DIR=/data` |
| Build fails | Check **Deployments** logs; run `npm run build` locally |
| Resources empty | Open **Resources** tab → **Refresh links** |
| 502 on start | Wait for health check; ensure `npm start` runs (not `npm run dev`) |

---

## Cost

Railway free tier includes limited usage. A small always-on app + 1 GB volume is usually enough for two users. Check [railway.app/pricing](https://railway.app/pricing).
