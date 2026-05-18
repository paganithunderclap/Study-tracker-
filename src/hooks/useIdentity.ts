import { useCallback, useState } from 'react'
import type { UserId } from '../types'

const IDENTITY_KEY = 'cat-prep-my-user-id'

function loadIdentity(): UserId | null {
  try {
    const v = localStorage.getItem(IDENTITY_KEY)
    if (v === 'you' || v === 'friend') return v
  } catch {
    /* ignore */
  }
  return null
}

export function useIdentity() {
  const [myUserId, setMyUserIdState] = useState<UserId | null>(loadIdentity)

  const setMyUserId = useCallback((id: UserId) => {
    localStorage.setItem(IDENTITY_KEY, id)
    setMyUserIdState(id)
  }, [])

  const clearIdentity = useCallback(() => {
    localStorage.removeItem(IDENTITY_KEY)
    setMyUserIdState(null)
  }, [])

  return { myUserId, setMyUserId, clearIdentity, needsSetup: myUserId === null }
}
