import type { UserId } from '../types'

interface IdentitySetupProps {
  users: Record<UserId, { name: string }>
  onSelect: (id: UserId) => void
}

export function IdentitySetup({ users, onSelect }: IdentitySetupProps) {
  return (
    <div className="identity-overlay">
      <div className="identity-card">
        <h2 className="section-title">Who are you?</h2>
        <p className="section-desc">
          Pick your profile once on this device. You can change your display name later in
          Profile — your friend does the same on their phone.
        </p>
        <div className="identity-buttons">
          {(['you', 'friend'] as UserId[]).map((id) => (
            <button key={id} type="button" className="identity-btn" onClick={() => onSelect(id)}>
              <span className="identity-btn-label">{users[id].name}</span>
              <span className="identity-btn-hint">{id === 'you' ? 'Student A' : 'Student B'}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
