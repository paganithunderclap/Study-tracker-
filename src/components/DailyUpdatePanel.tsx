import { useState } from 'react'
import { SECTIONS, type SectionId } from '../data/topics'
import type { DailyUpdate, UserId } from '../types'

interface DailyUpdatePanelProps {
  myUserId: UserId
  users: Record<UserId, { name: string }>
  updates: DailyUpdate[]
  onAdd: (data: Omit<DailyUpdate, 'id' | 'createdAt' | 'userId'>) => void
  onDelete: (id: string) => void
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function suggestSection(updates: DailyUpdate[]): SectionId {
  const order: SectionId[] = ['varc', 'dilr', 'qa']
  const today = todayIso()
  const doneToday = new Set(
    updates.filter((u) => u.date.slice(0, 10) === today).map((u) => u.section),
  )
  for (const s of order) {
    if (!doneToday.has(s)) return s
  }
  const counts = { varc: 0, dilr: 0, qa: 0 }
  for (const u of updates.slice(0, 14)) counts[u.section]++
  return order.reduce((a, b) => (counts[a] <= counts[b] ? a : b))
}

export function DailyUpdatePanel({
  myUserId,
  users,
  updates,
  onAdd,
  onDelete,
}: DailyUpdatePanelProps) {
  const [section, setSection] = useState<SectionId>(() => suggestSection(updates))
  const [note, setNote] = useState('')
  const [goalsMet, setGoalsMet] = useState(true)
  const [date, setDate] = useState(todayIso)

  const suggestion = suggestSection(updates)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    onAdd({ date: new Date(date).toISOString(), section, note: note.trim(), goalsMet })
    setNote('')
    const nextSection = suggestSection(updates)
    setSection(nextSection)
  }

  return (
    <section className="section">
      <div>
        <h2 className="section-title">Daily self-update</h2>
        <p className="section-desc">
          Log what section you focused on today. Suggested next:{' '}
          <strong style={{ color: SECTIONS.find((s) => s.id === suggestion)?.color }}>
            {SECTIONS.find((s) => s.id === suggestion)?.name}
          </strong>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-grid">
          <label className="field">
            <span className="field-label">Date</span>
            <input
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>

          <label className="field">
            <span className="field-label">Section today</span>
            <select
              className="select"
              value={section}
              onChange={(e) => setSection(e.target.value as SectionId)}
            >
              {SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field form-span-2">
            <span className="field-label">What did you cover?</span>
            <textarea
              className="input-field textarea"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. 2 Aeon essays + 1 RC set; or 3 DILR puzzles on seating..."
              required
            />
          </label>

          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={goalsMet}
              onChange={(e) => setGoalsMet(e.target.checked)}
            />
            <span>Hit today&apos;s goals</span>
          </label>
        </div>

        <button type="submit" className="btn-submit">
          Post daily update
        </button>
      </form>

      <div>
        <h3 className="section-title" style={{ fontSize: '1rem' }}>
          Recent updates
        </h3>
        <ul className="update-list">
          {updates.length === 0 && (
            <li className="empty-state" style={{ padding: '1.5rem' }}>
              No daily updates yet.
            </li>
          )}
          {updates.slice(0, 20).map((u) => {
            const sec = SECTIONS.find((s) => s.id === u.section)!
            return (
              <li key={u.id} className="update-item">
                <span className="topic-dot" style={{ backgroundColor: sec.color }} />
                <div className="session-body">
                  <p className="session-topic">
                    {sec.name} · {users[u.userId].name}
                    {!u.goalsMet && <span className="tag-warn"> goals missed</span>}
                  </p>
                  <p className="session-meta">{u.note}</p>
                  <p className="session-meta">
                    {new Date(u.date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                </div>
                {u.userId === myUserId && (
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => onDelete(u.id)}
                    title="Delete"
                  >
                    ✕
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
