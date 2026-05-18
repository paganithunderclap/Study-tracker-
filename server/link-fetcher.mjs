import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SOURCES_FILE = join(__dirname, 'data', 'sources.json')
const CACHE_FILE = join(__dirname, 'data', 'resources-cache.json')
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

function loadSources() {
  return JSON.parse(readFileSync(SOURCES_FILE, 'utf-8'))
}

function loadCache() {
  if (!existsSync(CACHE_FILE)) return { fetchedAt: 0, bySection: {} }
  try {
    return JSON.parse(readFileSync(CACHE_FILE, 'utf-8'))
  } catch {
    return { fetchedAt: 0, bySection: {} }
  }
}

function saveCache(cache) {
  const dir = dirname(CACHE_FILE)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf-8')
}

function decodeHtml(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function extractLinks(html, source) {
  const found = new Map()
  const re = /<a[^>]+href=["']([^"']+)["'][^>]*>([^<]*)</gi
  let m
  while ((m = re.exec(html)) !== null) {
    let url = decodeHtml(m[1].trim())
    if (url.startsWith('/')) {
      try {
        url = new URL(url, source.url).href
      } catch {
        continue
      }
    }
    if (!url.startsWith('http')) continue
    if (source.linkPattern && !url.includes(source.linkPattern)) continue
    if (url.includes('#') && url.split('#')[0].length < 12) continue

    const title = decodeHtml(m[2].trim()) || url
    if (title.length < 4) continue
    if (!found.has(url)) found.set(url, { title: title.slice(0, 120), url, source: source.name })
  }
  return [...found.values()].slice(0, 25)
}

async function fetchSource(source) {
  const res = await fetch(source.url, {
    headers: {
      'User-Agent': 'CAT-Prep-Tracker/1.0 (study link aggregator)',
      Accept: 'text/html',
    },
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const html = await res.text()
  return extractLinks(html, source)
}

export async function getResourcesForSection(section, force = false) {
  const cache = loadCache()
  const age = Date.now() - (cache.fetchedAt || 0)
  if (!force && age < CACHE_TTL_MS && cache.bySection?.[section]?.length) {
    return { links: cache.bySection[section], cached: true, fetchedAt: cache.fetchedAt }
  }

  const sources = loadSources().filter((s) => s.section === section)
  const all = []
  const errors = []

  for (const source of sources) {
    try {
      const links = await fetchSource(source)
      all.push(...links)
    } catch (e) {
      errors.push({ source: source.name, error: e.message })
    }
  }

  const deduped = [...new Map(all.map((l) => [l.url, l])).values()].slice(0, 40)

  cache.fetchedAt = Date.now()
  cache.bySection = cache.bySection || {}
  cache.bySection[section] = deduped
  cache.errors = errors
  saveCache(cache)

  return { links: deduped, cached: false, fetchedAt: cache.fetchedAt, errors }
}

export async function refreshAllResources() {
  const sections = ['varc', 'dilr', 'qa']
  const result = {}
  for (const s of sections) {
    result[s] = await getResourcesForSection(s, true)
  }
  return result
}
