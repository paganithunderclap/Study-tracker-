import { useState } from 'react'
import type { UserId } from '../types'

interface ProfilePanelProps {
  myUserId: UserId
  users: Record<UserId, { name: string }>
  onSaveName: (name: string) => void
  onSwitchUser: () => void
}

export function ProfilePanel({ myUserId, users, onSaveName, onSwitchUser }: ProfilePanelProps) {
  const partnerId: UserId = myUserId === 'you' ? 'friend' : 'you'
  const [name, setName] = useState(users[myUserId].name)
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    onSaveName(name.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <section className="section">
      <div>
        <h2 className="section-title">My profile</h2>
        <p className="section-desc">
          Change your display name here. Your study partner edits theirs on their own device.
        </p>
      </div>

      <form onSubmit={handleSave} className="form-card profile-form">
        <label className="field">
          <span className="field-label">Your name</span>
          <input
            type="text"
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
          />
        </label>

        <p className="profile-partner">
          Study partner: <strong>{users[partnerId].name}</strong>
          <span className="muted"> (they change this on their device)</span>
        </p>

        <div className="btn-row" style={{ marginTop: '1rem' }}>
          <button type="submit" className="btn-submit" style={{ width: 'auto', marginTop: 0 }}>
            {saved ? 'Saved!' : 'Save my name'}
          </button>
          <button type="button" className="btn" onClick={onSwitchUser}>
            Switch profile
          </button>
        </div>
      </form>
    </section>
  )
}
