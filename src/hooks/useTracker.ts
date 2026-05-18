import { useCallback, useEffect, useRef, useState } from 'react'
import type { DailyUpdate, StudySession, TrackerState, UserId } from '../types'

const STORAGE_KEY = 'cat-prep-tracker'

const DEFAULT_STATE: TrackerState = {
  users: { you: { name: 'You' }, friend: { name: 'Friend' } },
  sessions: [],
  dailyUpdates: [],
}

function loadLocal(): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as TrackerState
      return {
        users: parsed.users ?? DEFAULT_STATE.users,
        sessions: parsed.sessions ?? [],
        dailyUpdates: parsed.dailyUpdates ?? [],
      }
    }
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_STATE }
}

function saveLocal(state: TrackerState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function mergeById<T extends { id: string; createdAt: string }>(a: T[], b: T[]): T[] {
  const map = new Map<string, T>()
  for (const item of [...a, ...b]) {
    const existing = map.get(item.id)
    if (!existing || item.createdAt > existing.createdAt) map.set(item.id, item)
  }
  return [...map.values()].sort(
    (x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime(),
  )
}

function mergeState(local: TrackerState, remote: TrackerState): TrackerState {
  return {
    users: {
      you: remote.users?.you?.name ? remote.users.you : local.users.you,
      friend: remote.users?.friend?.name ? remote.users.friend : local.users.friend,
    },
    sessions: mergeById(local.sessions, remote.sessions),
    dailyUpdates: mergeById(local.dailyUpdates ?? [], remote.dailyUpdates ?? []),
  }
}

export function useTracker() {
  const [state, setState] = useState<TrackerState>(loadLocal)
  const [syncing, setSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [lastSynced, setLastSynced] = useState<Date | null>(null)
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const persist = useCallback((next: TrackerState) => {
    setState(next)
    saveLocal(next)
  }, [])

  const pushToServer = useCallback(async (data: TrackerState) => {
    setSyncing(true)
    setSyncError(null)
    try {
      const res = await fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Sync failed')
      setLastSynced(new Date())
    } catch {
      setSyncError('Could not sync — is the server running? (npm run dev)')
    } finally {
      setSyncing(false)
    }
  }, [])

  const scheduleSync = useCallback(
    (data: TrackerState) => {
      if (syncTimer.current) clearTimeout(syncTimer.current)
      syncTimer.current = setTimeout(() => pushToServer(data), 800)
    },
    [pushToServer],
  )

  const update = useCallback(
    (updater: (prev: TrackerState) => TrackerState) => {
      setState((prev) => {
        const next = updater(prev)
        saveLocal(next)
        scheduleSync(next)
        return next
      })
    },
    [scheduleSync],
  )

  const pullFromServer = useCallback(async () => {
    setSyncing(true)
    setSyncError(null)
    try {
      const res = await fetch('/api/state')
      if (!res.ok) throw new Error('Pull failed')
      const remote = (await res.json()) as TrackerState
      const local = loadLocal()
      const hasRemote =
        remote.sessions.length > 0 || (remote.dailyUpdates?.length ?? 0) > 0
      const hasLocal =
        local.sessions.length > 0 || (local.dailyUpdates?.length ?? 0) > 0

      if (!hasRemote && hasLocal) {
        await pushToServer(local)
        persist(local)
      } else if (hasRemote) {
        const merged = mergeState(local, remote)
        persist(merged)
        await pushToServer(merged)
      } else {
        persist(remote)
      }
      setLastSynced(new Date())
    } catch {
      setSyncError('Could not pull — start server with npm run dev')
    } finally {
      setSyncing(false)
    }
  }, [persist, pushToServer])

  useEffect(() => {
    pullFromServer()
  }, [pullFromServer])

  const setUserName = (userId: UserId, name: string) => {
    update((prev) => ({
      ...prev,
      users: { ...prev.users, [userId]: { name: name.trim() || prev.users[userId].name } },
    }))
  }

  const addSession = (session: Omit<StudySession, 'id' | 'createdAt'>) => {
    const entry: StudySession = {
      ...session,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    update((prev) => ({ ...prev, sessions: [entry, ...prev.sessions] }))
  }

  const deleteSession = (id: string) => {
    update((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }))
  }

  const addDailyUpdate = (payload: Omit<DailyUpdate, 'id' | 'createdAt'>) => {
    const entry: DailyUpdate = {
      ...payload,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    update((prev) => ({
      ...prev,
      dailyUpdates: [entry, ...(prev.dailyUpdates ?? [])],
    }))
  }

  const deleteDailyUpdate = (id: string) => {
    update((prev) => ({
      ...prev,
      dailyUpdates: (prev.dailyUpdates ?? []).filter((u) => u.id !== id),
    }))
  }

  return {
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
    pushToServer: () => pushToServer(state),
  }
}
