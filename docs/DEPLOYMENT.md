# Deployment Guide

## Requirements

- Node.js 20+
- Persistent disk for `DATA_DIR` (sessions must survive redeploys)

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | HTTP port |
| `DATA_DIR` | `./server/data` | Folder for `tracker.json` |
| `DATA_FILE` | `$DATA_DIR/tracker.json` | Override full file path |
| `API_ONLY` | unset | Set `1` for dev API-only mode |

Copy `.env.example` and adjust for your host.

## Local production test

```bash
npm run build
npm start
# http://localhost:8080
```

## Docker

```bash
docker build -t cat-prep-tracker .
docker run -p 8080:8080 -v cat-prep-data:/data -e DATA_DIR=/data cat-prep-tracker
```

## Render

1. New **Web Service** → connect GitHub repo
2. **Build command:** `npm install && npm run build`
3. **Start command:** `npm start`
4. Add **Disk** (1 GB), mount path: `/data`
5. Environment: `DATA_DIR=/data`
6. Share the `.onrender.com` URL with your study partner

## Railway

1. Deploy from repo
2. Add a **Volume**, mount at `/data`
3. Variables: `DATA_DIR=/data`, `PORT` (auto)
4. Start: `npm start`

## Fly.io

```bash
fly launch
fly volumes create cat_data --size 1
# Set DATA_DIR=/data in fly.toml [env]
fly deploy
```

## Vercel / Netlify (frontend only)

Not recommended as-is — the app needs the Node API and file storage. Use Render/Railway/Fly/Docker/VPS instead.

## Post-deploy checklist

- [ ] Both users open the **same URL**
- [ ] Each picks their profile on first visit
- [ ] Each sets their name under **Profile**
- [ ] Log a test session and confirm partner sees it after **Refresh**
- [ ] Back up `tracker.json` periodically

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Data lost after redeploy | Attach persistent volume to `DATA_DIR` |
| Resources empty | Click **Refresh links**; check `sources.json` URLs |
| Sync error in dev | Run `npm run dev` (starts API on 3847) |
| SSL on `npm install` | Use `--strict-ssl=false` or different network |
