import { SECTIONS } from '../data/topics'
import type { UserId, StudySession } from '../types'
import { computeUserStats, formatHours } from '../utils/stats'
import { StatCard } from './StatCard'

const USER_COLORS: Record<UserId, string> = {
  you: '#6366f1',
  friend: '#ec4899',
}

interface OverviewPanelProps {
  sessions: StudySession[]
  users: Record<UserId, { name: string }>
}

export function OverviewPanel({ sessions, users }: OverviewPanelProps) {
  const youStats = computeUserStats(sessions, 'you')
  const friendStats = computeUserStats(sessions, 'friend')
  const combined = youStats.totalHours + friendStats.totalHours

  return (
    <section className="section">
      <div>
        <h2 className="section-title">Overview</h2>
        <p className="section-desc">
          Per-person totals and averages — yours and your friend&apos;s will differ.
        </p>
      </div>

      <div className="grid-4">
        <StatCard
          label={`${users.you.name} — total`}
          value={formatHours(youStats.totalHours)}
          sub={`${youStats.sessionCount} sessions`}
          accent={USER_COLORS.you}
        />
        <StatCard
          label={`${users.you.name} — avg / session`}
          value={formatHours(youStats.avgHoursPerSession)}
          sub="your average intensity"
          accent={USER_COLORS.you}
        />
        <StatCard
          label={`${users.friend.name} — total`}
          value={formatHours(friendStats.totalHours)}
          sub={`${friendStats.sessionCount} sessions`}
          accent={USER_COLORS.friend}
        />
        <StatCard
          label={`${users.friend.name} — avg / session`}
          value={formatHours(friendStats.avgHoursPerSession)}
          sub="friend's average intensity"
          accent={USER_COLORS.friend}
        />
      </div>

      <div className="grid-2">
        <UserSectionBreakdown name={users.you.name} stats={youStats} color={USER_COLORS.you} />
        <UserSectionBreakdown name={users.friend.name} stats={friendStats} color={USER_COLORS.friend} />
      </div>

      <div className="card">
        <p className="panel-title">Combined progress</p>
        <div className="progress-track">
          {combined > 0 && (
            <>
              <div
                style={{
                  width: `${(youStats.totalHours / combined) * 100}%`,
                  backgroundColor: USER_COLORS.you,
                }}
                title={users.you.name}
              />
              <div
                style={{
                  width: `${(friendStats.totalHours / combined) * 100}%`,
                  backgroundColor: USER_COLORS.friend,
                }}
                title={users.friend.name}
              />
            </>
          )}
        </div>
        <div className="progress-labels">
          <span>
            {users.you.name}: {formatHours(youStats.totalHours)} (
            {combined > 0 ? Math.round((youStats.totalHours / combined) * 100) : 0}%)
          </span>
          <span>
            {users.friend.name}: {formatHours(friendStats.totalHours)} (
            {combined > 0 ? Math.round((friendStats.totalHours / combined) * 100) : 0}%)
          </span>
        </div>
      </div>

      <div className="grid-2">
        <StatCard
          label={`${users.you.name} — last 7 days`}
          value={formatHours(youStats.last7DaysHours)}
          sub={`${youStats.streakDays} day streak`}
          accent={USER_COLORS.you}
        />
        <StatCard
          label={`${users.friend.name} — last 7 days`}
          value={formatHours(friendStats.last7DaysHours)}
          sub={`${friendStats.streakDays} day streak`}
          accent={USER_COLORS.friend}
        />
      </div>
    </section>
  )
}

function UserSectionBreakdown({
  name,
  stats,
  color,
}: {
  name: string
  stats: ReturnType<typeof computeUserStats>
  color: string
}) {
  const total = stats.totalHours || 1

  return (
    <div className="card">
      <p className="panel-title" style={{ color, fontWeight: 600 }}>
        {name} — by section
      </p>
      <div className="stack">
        {SECTIONS.map((sec) => {
          const hrs = stats.sectionHours[sec.id]
          const pct = (hrs / total) * 100
          return (
            <div key={sec.id}>
              <div className="bar-row">
                <span>{sec.name}</span>
                <span>{formatHours(hrs)}</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${pct}%`, backgroundColor: sec.color }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

