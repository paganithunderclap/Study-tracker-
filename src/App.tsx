import { useState } from 'react'
import { DailyUpdatePanel } from './components/DailyUpdatePanel'
import { DilrProgressPanel } from './components/DilrProgressPanel'
import { HomeDashboard } from './components/HomeDashboard'
import { LandingPage } from './components/LandingPage'
import { LogSessionForm } from './components/LogSessionForm'
import { OverviewPanel } from './components/OverviewPanel'
import { ProfilePanel } from './components/ProfilePanel'
import { ResourceLinksPanel } from './components/ResourceLinksPanel'
import { SessionHistory } from './components/SessionHistory'
import { TopicBreakdown } from './components/TopicBreakdown'
import { useIdentity } from './hooks/useIdentity'
import { useTracker } from './hooks/useTracker'

type Tab =
  | 'home'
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

  const [tab, setTab] = useState<Tab>('home')

  if (needsSetup || myUserId === null) {
    return <LandingPage users={state.users} onSelect={setMyUserId} />
  }

  const me = myUserId

  const navItems: [Tab, string][] = [
    ['home', 'Home'],
    ['overview', 'Overview'],
    ['dilr', 'DILR'],
    ['topics', 'By topic'],
    ['daily', 'Daily'],
    ['resources', 'Resources'],
    ['log', 'Log'],
    ['history', 'History'],
    ['profile', 'Profile'],
  ]

  return (
    <div className="app">
      <div className="app-glow" />
      <div className="app-glow app-glow-2" />

      <div className="container">
        <header className="header animate-in">
          <div className="header-row">
            <div>
              <p className="badge">CAT 2026 Prep</p>
              <h1 className="title">Study Tracker</h1>
              <p className="subtitle">
                <span className="user-pill" style={{ borderColor: me === 'you' ? '#6366f1' : '#ec4899' }}>
                  {state.users[me].name}
                </span>
                {' · '}
                vs {state.users[me === 'you' ? 'friend' : 'you'].name}
              </p>
            </div>

            <div className="header-actions">
              <div className="btn-row">
                <button
                  type="button"
                  className={`btn sync-btn${syncing ? ' syncing' : ''}`}
                  onClick={pullFromServer}
                  disabled={syncing}
                >
                  {syncing ? 'Syncing…' : '↻ Refresh'}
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
                  'Connected'
                )}
              </p>
            </div>
          </div>
        </header>

        <nav className="nav">
          {navItems.map(([id, label]) => (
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

        <main className={`main tab-panel${tab ? ` tab-${tab}` : ''}`} key={tab}>
          {tab === 'home' && (
            <HomeDashboard
              myUserId={me}
              state={state}
              onNavigate={(t) => setTab(t as Tab)}
            />
          )}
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
            <LogSessionForm myUserId={me} users={state.users} onSubmit={addSession} />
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
          Hosted on Railway? Set <code>DATA_DIR=/data</code> and attach a volume.
        </footer>
      </div>
    </div>
  )
}
