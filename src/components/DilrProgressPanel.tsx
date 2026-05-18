import { getSectionTopics } from '../data/topics'
import type { StudySession, UserId } from '../types'
import {
  computeDilrProgress,
  dilrCompletionPct,
  formatHours,
} from '../utils/dilrStats'

const USER_COLORS: Record<UserId, string> = {
  you: '#6366f1',
  friend: '#ec4899',
}

interface DilrProgressPanelProps {
  sessions: StudySession[]
  users: Record<UserId, { name: string }>
}

export function DilrProgressPanel({ sessions, users }: DilrProgressPanelProps) {
  const you = computeDilrProgress(sessions, 'you')
  const friend = computeDilrProgress(sessions, 'friend')
  const dilrTopics = getSectionTopics('dilr')

  return (
    <section className="section">
      <div>
        <h2 className="section-title">DILR progress</h2>
        <p className="section-desc">
          Deep track for Data Interpretation &amp; Logical Reasoning — hours, sets, confidence &amp;
          accuracy per topic.
        </p>
      </div>

      <div className="grid-2">
        <DilrSummaryCard name={users.you.name} progress={you} color={USER_COLORS.you} />
        <DilrSummaryCard name={users.friend.name} progress={friend} color={USER_COLORS.friend} />
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>DILR topic</th>
              <th>{users.you.name}</th>
              <th>Sets</th>
              <th>Conf.</th>
              <th>{users.friend.name}</th>
              <th>Sets</th>
              <th>Conf.</th>
            </tr>
          </thead>
          <tbody>
            {dilrTopics.map((topic) => {
              const y = you.topics.find((t) => t.topicId === topic.id)!
              const f = friend.topics.find((t) => t.topicId === topic.id)!
              return (
                <tr key={topic.id}>
                  <td>{topic.name}</td>
                  <td className="tabular" style={{ color: USER_COLORS.you }}>
                    {formatHours(y.hours)}
                  </td>
                  <td className="tabular muted">{y.setsCompleted || '—'}</td>
                  <td className="tabular muted">
                    {y.avgConfidence != null ? y.avgConfidence.toFixed(1) : '—'}
                  </td>
                  <td className="tabular" style={{ color: USER_COLORS.friend }}>
                    {formatHours(f.hours)}
                  </td>
                  <td className="tabular muted">{f.setsCompleted || '—'}</td>
                  <td className="tabular muted">
                    {f.avgConfidence != null ? f.avgConfidence.toFixed(1) : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function DilrSummaryCard({
  name,
  progress,
  color,
}: {
  name: string
  progress: ReturnType<typeof computeDilrProgress>
  color: string
}) {
  const pct = dilrCompletionPct(progress)

  return (
    <div className="card">
      <p className="panel-title" style={{ color, fontWeight: 600 }}>
        {name}
      </p>
      <div className="dilr-stats-row">
        <div>
          <span className="stat-label">Total DILR hours</span>
          <p className="stat-value" style={{ color, fontSize: '1.25rem' }}>
            {formatHours(progress.totalHours)}
          </p>
        </div>
        <div>
          <span className="stat-label">Sets done</span>
          <p className="stat-value" style={{ color, fontSize: '1.25rem' }}>
            {progress.totalSets}
          </p>
        </div>
        <div>
          <span className="stat-label">Topics touched</span>
          <p className="stat-value" style={{ color, fontSize: '1.25rem' }}>
            {progress.topicsTouched}/{progress.topicsTotal}
          </p>
        </div>
      </div>
      <div className="bar-track" style={{ marginTop: '0.75rem' }}>
        <div className="bar-fill" style={{ width: `${pct}%`, backgroundColor: '#8b5cf6' }} />
      </div>
      <p className="muted" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
        {pct}% of DILR syllabus covered
      </p>
    </div>
  )
}
