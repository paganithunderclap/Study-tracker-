import { SECTIONS } from '../data/topics'
import type { UserId } from '../types'

interface LandingPageProps {
  users: Record<UserId, { name: string }>
  onSelect: (id: UserId) => void
}

const FEATURES = [
  { icon: '📊', title: 'Topic-wise hours', desc: 'VARC, DILR & QA — every CAT topic tracked' },
  { icon: '🧩', title: 'DILR deep dive', desc: 'Sets, confidence & accuracy per puzzle type' },
  { icon: '📝', title: 'Daily updates', desc: 'Post what section you crushed today' },
  { icon: '🔗', title: 'Prep resources', desc: 'Aeon essays, 2IIM, Cracku links — auto-fetched' },
  { icon: '👥', title: 'Study partner', desc: 'Compare progress side-by-side in real time' },
  { icon: '🔥', title: 'Streaks & averages', desc: 'Stay accountable with 7-day stats' },
]

export function LandingPage({ users, onSelect }: LandingPageProps) {
  return (
    <div className="landing">
      <div className="landing-bg" />
      <div className="landing-grid" />

      <header className="landing-hero animate-in">
        <p className="badge landing-badge">CAT 2026 · Study Tracker</p>
        <h1 className="landing-title">
          Prep smarter.
          <span className="landing-gradient"> Track together.</span>
        </h1>
        <p className="landing-lead">
          The intensive tracker built for two CAT aspirants — log hours, beat DILR, read Aeon,
          and keep each other honest.
        </p>

        <div className="section-pills">
          {SECTIONS.map((s) => (
            <span key={s.id} className="section-pill" style={{ borderColor: s.color, color: s.color }}>
              {s.name}
            </span>
          ))}
        </div>
      </header>

      <section className="features-grid animate-in delay-1">
        {FEATURES.map((f) => (
          <article key={f.title} className="feature-card interactive-card">
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </article>
        ))}
      </section>

      <section className="landing-cta animate-in delay-2">
        <h2 className="section-title">Who&apos;s logging in?</h2>
        <p className="section-desc">Pick once on this device — change your name anytime in Profile.</p>

        <div className="identity-buttons landing-identities">
          {(['you', 'friend'] as UserId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="identity-btn landing-identity-btn"
              onClick={() => onSelect(id)}
            >
              <span className="identity-btn-label">{users[id].name}</span>
              <span className="identity-btn-hint">
                {id === 'you' ? 'Student A · tap to enter' : 'Student B · tap to enter'}
              </span>
            </button>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <p>Deploy on Railway · syncs via shared server · MIT license</p>
      </footer>
    </div>
  )
}
