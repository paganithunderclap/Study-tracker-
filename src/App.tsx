import { useState } from 'react'
import { DailyUpdatePanel } from './components/DailyUpdatePanel'
import { DilrProgressPanel } from './components/DilrProgressPanel'
import { IdentitySetup } from './components/IdentitySetup'
import { LogSessionForm } from './components/LogSessionForm'
import { OverviewPanel } from './components/OverviewPanel'
import { ProfilePanel } from './components/ProfilePanel'
import { ResourceLinksPanel } from './components/ResourceLinksPanel'
import { SessionHistory } from './components/SessionHistory'
import { TopicBreakdown } from './components/TopicBreakdown'
import { useIdentity } from './hooks/useIdentity'
import { useTracker } from './hooks/useTracker'

type Tab =
  | 'overview'
  | 'dilr'
  | 'topics'
  | 'daily'
  | 'resources'
  | 'log'
  | 'history'
  | 'profile'

export default function App() {
  const { myUserId, setMyUserId, clearIdentity, needsSetup } = useIdentity()
  const {
    state,
    syncing,
    syncError,
    lastSynced,
    setUserName,
    addSession,
    deleteSession,
    addDailyUpdate,
    deleteDailyUpdate,
    pullFromServer,
    pushToServer,
  } = useTracker()

  const [tab, setTab] = useState<Tab>('overview')

  if (needsSetup || myUserId === null) {
    return <IdentitySetup users={state.users} onSelect={setMyUserId} />
  }

  const me = myUserId

  return (
    <div className="app">
      <div className="app-glow" />

      <div className="container">
        <header className="header">
          <div className="header-row">
            <div>
              <p className="badge">CAT 2026 Prep</p>
              <h1 className="title">Study Tracker</h1>
              <p className="subtitle">
                Logged in as <strong>{state.users[me].name}</strong> — track hours, DILR
                progress &amp; daily updates with your partner.
              </p>
            </div>

            <div className="header-actions">
              <div className="btn-row">
                <button type="button" className="btn" onClick={pullFromServer} disabled={syncing}>
                  {syncing ? 'Syncing…' : 'Refresh'}
                </button>
                <button type="button" className="btn btn-primary" onClick={pushToServer} disabled={syncing}>
                  Push sync
                </button>
              </div>
              <p className="sync-status">
                {syncError ? (
                  <span className="sync-error">{syncError}</span>
                ) : lastSynced ? (
                  `Synced ${lastSynced.toLocaleTimeString()}`
                ) : (
                  'Local + shared sync'
                )}
              </p>
            </div>
          </div>
        </header>

        <nav className="nav">
          {(
            [
              ['overview', 'Overview'],
              ['dilr', 'DILR'],
              ['topics', 'By topic'],
              ['daily', 'Daily update'],
              ['resources', 'Resources'],
              ['log', 'Log session'],
              ['history', 'History'],
              ['profile', 'Profile'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`nav-tab${tab === id ? ' active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="main">
          {tab === 'overview' && (
            <OverviewPanel sessions={state.sessions} users={state.users} />
          )}
          {tab === 'dilr' && (
            <DilrProgressPanel sessions={state.sessions} users={state.users} />
          )}
          {tab === 'topics' && (
            <TopicBreakdown sessions={state.sessions} users={state.users} />
          )}
          {tab === 'daily' && (
            <DailyUpdatePanel
              myUserId={me}
              users={state.users}
              updates={state.dailyUpdates ?? []}
              onAdd={(data) => addDailyUpdate({ ...data, userId: me })}
              onDelete={deleteDailyUpdate}
            />
          )}
          {tab === 'resources' && <ResourceLinksPanel />}
          {tab === 'log' && (
            <LogSessionForm
              myUserId={me}
              users={state.users}
              onSubmit={addSession}
            />
          )}
          {tab === 'history' && (
            <SessionHistory
              sessions={state.sessions}
              users={state.users}
              onDelete={deleteSession}
            />
          )}
          {tab === 'profile' && (
            <ProfilePanel
              myUserId={me}
              users={state.users}
              onSaveName={(name) => setUserName(me, name)}
              onSwitchUser={clearIdentity}
            />
          )}
        </main>

        <footer className="footer">
          Data: server <code>tracker.json</code> + browser cache. See{' '}
          <code>docs/ARCHITECTURE.md</code> for hosting.
        </footer>
      </div>
    </div>
  )
}
