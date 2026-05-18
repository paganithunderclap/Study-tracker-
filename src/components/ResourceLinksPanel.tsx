import { useEffect, useState } from 'react'
import { SECTIONS, type SectionId } from '../data/topics'
import type { ResourceLink } from '../types'

export function ResourceLinksPanel() {
  const [section, setSection] = useState<SectionId>('varc')
  const [links, setLinks] = useState<ResourceLink[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cached, setCached] = useState(false)

  const load = async (refresh = false) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/resources/${section}${refresh ? '?refresh=1' : ''}`)
      if (!res.ok) throw new Error('Failed to load resources')
      const data = await res.json()
      setLinks(data.links ?? [])
      setCached(!!data.cached)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not fetch links')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [section])

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h2 className="section-title">Study resources</h2>
          <p className="section-desc">
            Links pulled from Aeon, 2IIM, Cracku, CATKing &amp; more (server-side, refreshed daily).
            {cached && ' Showing cached results.'}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => load(true)} disabled={loading}>
          {loading ? 'Fetching…' : 'Refresh links'}
        </button>
      </div>

      <div className="filter-group" style={{ marginBottom: '1rem' }}>
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`filter-btn${section === s.id ? ' active' : ''}`}
            onClick={() => setSection(s.id)}
            style={section === s.id ? { boxShadow: `inset 0 -2px 0 ${s.color}` } : undefined}
          >
            {s.name}
          </button>
        ))}
      </div>

      {section === 'varc' && (
        <p className="resource-tip">
          <strong>VARC tip:</strong> Read 1–2{' '}
          <a href="https://aeon.co/essays" target="_blank" rel="noreferrer">
            Aeon essays
          </a>{' '}
          daily for CAT-level RC practice.
        </p>
      )}

      {error && <p className="sync-error">{error}</p>}

      <ul className="resource-list">
        {links.length === 0 && !loading && (
          <li className="empty-state">No links yet — try Refresh (sites may block bots occasionally).</li>
        )}
        {links.map((link) => (
          <li key={link.url} className="resource-item">
            <a href={link.url} target="_blank" rel="noreferrer noopener" className="resource-link">
              {link.title}
            </a>
            <span className="resource-source">{link.source}</span>
          </li>
        ))}
      </ul>

      <p className="muted" style={{ fontSize: '0.75rem', marginTop: '1rem' }}>
        Sources configured in <code>server/data/sources.json</code>. Add URLs there to track more sites.
      </p>
    </section>
  )
}
