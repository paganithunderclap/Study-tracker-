import { SECTIONS } from '../data/topics'
import type { TrackerState, UserId } from '../types'
import { computeDilrProgress, dilrCompletionPct } from '../utils/dilrStats'
import { computeUserStats, formatHours } from '../utils/stats'

const USER_COLORS: Record<UserId, string> = {
  you: '#6366f1',
  friend: '#ec4899',
}

interface HomeDashboardProps {
  myUserId: UserId
  state: Pick<TrackerState, 'users' | 'sessions' | 'dailyUpdates'>
  onNavigate: (tab: string) => void
}

export function HomeDashboard({ myUserId, state, onNavigate }: HomeDashboardProps) {
  const me = computeUserStats(state.sessions, myUserId)
  const partnerId: UserId = myUserId === 'you' ? 'friend' : 'you'
  const partner = computeUserStats(state.sessions, partnerId)
  const dilr = computeDilrProgress(state.sessions, myUserId)
  const today = new Date().toISOString().slice(0, 10)
  const todayUpdate = (state.dailyUpdates ?? []).find(
    (u) => u.userId === myUserId && u.date.slice(0, 10) === today,
  )

  const quickActions = [
    { id: 'log', label: 'Log session', icon: '⏱️', desc: 'Add study hours' },
    { id: 'daily', label: 'Daily update', icon: '📋', desc: "Today's focus" },
    { id: 'dilr', label: 'DILR board', icon: '🧩', desc: 'Sets & confidence' },
    { id: 'resources', label: 'Resources', icon: '📚', desc: 'Aeon & prep links' },
  ]

  return (
    <section className="section home-dashboard">
      <div className="home-hero animate-in">
        <h2 className="home-greeting">
          Hey, <span style={{ color: USER_COLORS[myUserId] }}>{state.users[myUserId].name}</span> 👋
        </h2>
        <p className="section-desc">
          {todayUpdate
            ? `Today you logged ${SECTIONS.find((s) => s.id === todayUpdate.section)?.name} — keep going!`
            : "Haven't posted today's section update yet."}
        </p>
      </div>

      <div className="home-stats animate-in delay-1">
        <div className="stat-card interactive-card home-stat">
          <p className="stat-label">Your total</p>
          <p className="stat-value" style={{ color: USER_COLORS[myUserId] }}>
            {formatHours(me.totalHours)}
          </p>
          <p className="stat-sub">{me.sessionCount} sessions · {me.streakDays}d streak</p>
        </div>
        <div className="stat-card interactive-card home-stat">
          <p className="stat-label">{state.users[partnerId].name}</p>
          <p className="stat-value" style={{ color: USER_COLORS[partnerId] }}>
            {formatHours(partner.totalHours)}
          </p>
          <p className="stat-sub">
            {partner.totalHours > me.totalHours ? 'Ahead of you' : 'Behind you'} · avg{' '}
            {formatHours(partner.avgHoursPerSession)}/session
          </p>
        </div>
        <div className="stat-card interactive-card home-stat">
          <p className="stat-label">DILR coverage</p>
          <p className="stat-value" style={{ color: '#8b5cf6' }}>
            {dilrCompletionPct(dilr)}%
          </p>
          <div className="bar-track" style={{ marginTop: '0.5rem' }}>
            <div
              className="bar-fill bar-fill-animated"
              style={{ width: `${dilrCompletionPct(dilr)}%`, backgroundColor: '#8b5cf6' }}
            />
          </div>
          <p className="stat-sub">
            {dilr.topicsTouched}/{dilr.topicsTotal} topics · {dilr.totalSets} sets
          </p>
        </div>
      </div>

      <div className="quick-actions animate-in delay-2">
        <h3 className="section-title" style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>
          Quick actions
        </h3>
        <div className="quick-actions-grid">
          {quickActions.map((a) => (
            <button
              key={a.id}
              type="button"
              className="quick-action-btn interactive-card"
              onClick={() => onNavigate(a.id)}
            >
              <span className="quick-action-icon">{a.icon}</span>
              <span className="quick-action-label">{a.label}</span>
              <span className="quick-action-desc">{a.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="section-bars animate-in delay-3">
        <h3 className="section-title" style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>
          Your section split
        </h3>
        {SECTIONS.map((sec) => {
          const hrs = me.sectionHours[sec.id]
          const pct = me.totalHours > 0 ? (hrs / me.totalHours) * 100 : 0
          return (
            <div key={sec.id} className="section-bar-row">
              <div className="bar-row">
                <span>{sec.name}</span>
                <span>{formatHours(hrs)}</span>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill bar-fill-animated"
                  style={{ width: `${pct}%`, backgroundColor: sec.color }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
