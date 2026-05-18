/**
 * CAT Prep Tracker — backend
 */
import express from 'express'
import cors from 'cors'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { getResourcesForSection, refreshAllResources } from './link-fetcher.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const DIST = join(ROOT, 'dist')

const API_ONLY = process.env.API_ONLY === '1'
const PORT = Number(process.env.PORT) || (API_ONLY ? 3847 : 8080)
const DATA_DIR = process.env.DATA_DIR || join(__dirname, 'data')
const DATA_FILE = process.env.DATA_FILE || join(DATA_DIR, 'tracker.json')

const DEFAULT_STATE = {
  users: { you: { name: 'You' }, friend: { name: 'Friend' } },
  sessions: [],
  dailyUpdates: [],
}

function normalizeState(raw) {
  return {
    users: raw.users ?? DEFAULT_STATE.users,
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    dailyUpdates: Array.isArray(raw.dailyUpdates) ? raw.dailyUpdates : [],
  }
}

function readState() {
  if (!existsSync(DATA_FILE)) return structuredClone(DEFAULT_STATE)
  try {
    return normalizeState(JSON.parse(readFileSync(DATA_FILE, 'utf-8')))
  } catch {
    return structuredClone(DEFAULT_STATE)
  }
}

function writeState(state) {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true })
  writeFileSync(DATA_FILE, JSON.stringify(normalizeState(state), null, 2), 'utf-8')
}

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, dataFile: DATA_FILE })
})

app.get('/api/state', (_req, res) => {
  res.json(readState())
})

app.put('/api/state', (req, res) => {
  const body = req.body ?? {}
  if (!body.users) {
    res.status(400).json({ error: 'Invalid payload: users required' })
    return
  }
  writeState(body)
  res.json({ ok: true })
})

app.get('/api/resources/:section', async (req, res) => {
  const section = req.params.section
  if (!['varc', 'dilr', 'qa'].includes(section)) {
    res.status(400).json({ error: 'Invalid section' })
    return
  }
  try {
    const force = req.query.refresh === '1'
    const data = await getResourcesForSection(section, force)
    res.json(data)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/resources/refresh', async (_req, res) => {
  try {
    const data = await refreshAllResources()
    res.json(data)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

if (!API_ONLY) {
  app.use(express.static(DIST, { maxAge: '1h', index: false }))
  app.get('*', (_req, res) => {
    res.sendFile(join(DIST, 'index.html'))
  })
}

app.listen(PORT, () => {
  const mode = API_ONLY ? 'API only (dev)' : 'production (app + API)'
  console.log(`CAT prep server [${mode}] → http://localhost:${PORT}`)
  if (!API_ONLY) console.log(`Data file → ${DATA_FILE}`)
})
