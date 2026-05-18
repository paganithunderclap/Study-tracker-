import { useState } from 'react'
import { TOPICS, SECTIONS, type SectionId } from '../data/topics'
import type { DilrMetrics, UserId } from '../types'

interface LogSessionFormProps {
  myUserId: UserId
  users: Record<UserId, { name: string }>
  onSubmit: (data: {
    userId: UserId
    topicId: string
    hours: number
    date: string
    notes?: string
    dilr?: DilrMetrics
  }) => void
}

export function LogSessionForm({ myUserId, users, onSubmit }: LogSessionFormProps) {
  const [userId, setUserId] = useState<UserId>(myUserId)
  const [section, setSection] = useState<SectionId>(SECTIONS[0].id)
  const [topicId, setTopicId] = useState(TOPICS[0].id)
  const [hours, setHours] = useState('1.5')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [setsCompleted, setSetsCompleted] = useState('')
  const [confidence, setConfidence] = useState('3')
  const [accuracyPct, setAccuracyPct] = useState('')

  const sectionTopics = TOPICS.filter((t) => t.section === section)
  const isDilr = section === 'dilr'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const h = parseFloat(hours)
    if (!h || h <= 0 || h > 16) return

    let dilr: DilrMetrics | undefined
    if (isDilr) {
      dilr = {
        setsCompleted: setsCompleted ? parseInt(setsCompleted, 10) : undefined,
        confidence: parseInt(confidence, 10) as DilrMetrics['confidence'],
        accuracyPct: accuracyPct ? parseFloat(accuracyPct) : undefined,
      }
    }

    onSubmit({
      userId,
      topicId,
      hours: h,
      date: new Date(date).toISOString(),
      notes: notes.trim() || undefined,
      dilr,
    })
    setNotes('')
    setHours('1')
    setSetsCompleted('')
    setAccuracyPct('')
  }

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <h2 className="section-title" style={{ marginBottom: '1rem' }}>
        Log study session
      </h2>

      <div className="form-grid">
        <label className="field">
          <span className="field-label">Who studied?</span>
          <select
            className="select"
            value={userId}
            onChange={(e) => setUserId(e.target.value as UserId)}
          >
            <option value="you">{users.you.name}</option>
            <option value="friend">{users.friend.name}</option>
          </select>
        </label>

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
          <span className="field-label">Section</span>
          <select
            className="select"
            value={section}
            onChange={(e) => {
              const s = e.target.value as SectionId
              setSection(s)
              const first = TOPICS.find((t) => t.section === s)
              if (first) setTopicId(first.id)
            }}
          >
            {SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Topic</span>
          <select
            className="select"
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
          >
            {sectionTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Hours studied</span>
          <input
            type="number"
            className="input-field"
            step="0.25"
            min="0.25"
            max="16"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
          />
        </label>

        {isDilr && (
          <>
            <label className="field">
              <span className="field-label">Sets completed</span>
              <input
                type="number"
                className="input-field"
                min="0"
                max="50"
                value={setsCompleted}
                onChange={(e) => setSetsCompleted(e.target.value)}
                placeholder="e.g. 4"
              />
            </label>
            <label className="field">
              <span className="field-label">Confidence (1–5)</span>
              <select
                className="select"
                value={confidence}
                onChange={(e) => setConfidence(e.target.value)}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? '(struggling)' : n === 5 ? '(confident)' : ''}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Accuracy % (optional)</span>
              <input
                type="number"
                className="input-field"
                min="0"
                max="100"
                value={accuracyPct}
                onChange={(e) => setAccuracyPct(e.target.value)}
                placeholder="e.g. 75"
              />
            </label>
          </>
        )}

        <label className="field form-span-2">
          <span className="field-label">Notes (optional)</span>
          <input
            type="text"
            className="input-field"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isDilr
                ? 'e.g. 4-set LR puzzle, timed 18 min...'
                : 'e.g. 2 Aeon essays, 1 RC set...'
            }
          />
        </label>
      </div>

      <button type="submit" className="btn-submit">
        Add session
      </button>
    </form>
  )
}
