import { useState } from 'react'
import { SECTIONS, TOPICS, type SectionId } from '../data/topics'
import type { StudySession, UserId } from '../types'
import { computeUserStats, formatHours } from '../utils/stats'

const USER_COLORS: Record<UserId, string> = {
  you: '#6366f1',
  friend: '#ec4899',
}

interface TopicBreakdownProps {
  sessions: StudySession[]
  users: Record<UserId, { name: string }>
}

export function TopicBreakdown({ sessions, users }: TopicBreakdownProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all')
  const youStats = computeUserStats(sessions, 'you')
  const friendStats = computeUserStats(sessions, 'friend')

  const filteredTopics =
    sectionFilter === 'all'
      ? TOPICS
      : TOPICS.filter((t) => t.section === sectionFilter)

  const maxHours = Math.max(
    0.1,
    ...filteredTopics.flatMap((t) => [
      youStats.topicHours[t.id] ?? 0,
      friendStats.topicHours[t.id] ?? 0,
    ]),
  )

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h2 className="section-title">Topic breakdown</h2>
          <p className="section-desc">
            Hours and per-session average for each CAT topic — compared side by side.
          </p>
        </div>
        <div className="filter-group">
          <FilterBtn active={sectionFilter === 'all'} onClick={() => setSectionFilter('all')}>
            All
          </FilterBtn>
          {SECTIONS.map((s) => (
            <FilterBtn
              key={s.id}
              active={sectionFilter === s.id}
              onClick={() => setSectionFilter(s.id)}
              color={s.color}
            >
              {s.name}
            </FilterBtn>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Topic</th>
              <th>{users.you.name}</th>
              <th>avg</th>
              <th>{users.friend.name}</th>
              <th>avg</th>
              <th style={{ width: '8rem' }}>Compare</th>
            </tr>
          </thead>
          <tbody>
            {filteredTopics.map((topic) => {
              const youH = youStats.topicHours[topic.id] ?? 0
              const friendH = friendStats.topicHours[topic.id] ?? 0
              const youAvg = youStats.topicAvgHours[topic.id] ?? 0
              const friendAvg = friendStats.topicAvgHours[topic.id] ?? 0
              const sec = SECTIONS.find((s) => s.id === topic.section)!

              return (
                <tr key={topic.id}>
                  <td>
                    <span className="topic-dot" style={{ backgroundColor: sec.color }} />
                    <span>{topic.name}</span>
                  </td>
                  <td className="tabular" style={{ color: USER_COLORS.you, fontWeight: 500 }}>
                    {formatHours(youH)}
                  </td>
                  <td className="tabular muted">
                    {youAvg > 0 ? formatHours(youAvg) : '—'}
                  </td>
                  <td className="tabular" style={{ color: USER_COLORS.friend, fontWeight: 500 }}>
                    {formatHours(friendH)}
                  </td>
                  <td className="tabular muted">
                    {friendAvg > 0 ? formatHours(friendAvg) : '—'}
                  </td>
                  <td>
                    <div className="compare-bar">
                      <div
                        style={{
                          width: `${(youH / maxHours) * 50}%`,
                          backgroundColor: USER_COLORS.you,
                          minWidth: youH > 0 ? 4 : 0,
                          borderRadius: '9999px 0 0 9999px',
                        }}
                      />
                      <div
                        style={{
                          width: `${(friendH / maxHours) * 50}%`,
                          backgroundColor: USER_COLORS.friend,
                          minWidth: friendH > 0 ? 4 : 0,
                          borderRadius: '0 9999px 9999px 0',
                        }}
                      />
                    </div>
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

function FilterBtn({
  children,
  active,
  onClick,
  color,
}: {
  children: React.ReactNode
  active: boolean
  onClick: () => void
  color?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`filter-btn${active ? ' active' : ''}`}
      style={active && color ? { boxShadow: `inset 0 -2px 0 ${color}` } : undefined}
    >
      {children}
    </button>
  )
}

