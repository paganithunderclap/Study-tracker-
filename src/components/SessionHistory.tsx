import { getTopic } from '../data/topics'
import type { StudySession, UserId } from '../types'
import { formatHours } from '../utils/stats'

const USER_COLORS: Record<UserId, string> = {
  you: '#6366f1',
  friend: '#ec4899',
}

interface SessionHistoryProps {
  sessions: StudySession[]
  users: Record<UserId, { name: string }>
  onDelete: (id: string) => void
}

export function SessionHistory({ sessions, users, onDelete }: SessionHistoryProps) {
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  if (sorted.length === 0) {
    return (
      <section className="empty-state">
        No sessions yet. Log your first study block above.
      </section>
    )
  }

  return (
    <section className="section">
      <h2 className="section-title">Recent sessions</h2>
      <ul className="session-list">
        {sorted.slice(0, 50).map((session) => {
          const topic = getTopic(session.topicId)
          const userName = users[session.userId].name
          const dateStr = new Date(session.date).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          })

          return (
            <li key={session.id} className="session-item">
              <div
                className="session-accent"
                style={{ backgroundColor: USER_COLORS[session.userId] }}
              />
              <div className="session-body">
                <p className="session-topic">
                  {topic?.name ?? session.topicId}
                  <span className="muted"> · {userName}</span>
                </p>
                <p className="session-meta">
                  {dateStr}
                  {session.notes && ` · ${session.notes}`}
                </p>
              </div>
              <span className="session-hours" style={{ color: USER_COLORS[session.userId] }}>
                {formatHours(session.hours)}
              </span>
              <button
                type="button"
                className="btn-delete"
                onClick={() => onDelete(session.id)}
                title="Delete session"
              >
                ✕
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
