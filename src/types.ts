import type { SectionId } from './data/topics'

export type UserId = 'you' | 'friend'

export interface UserProfile {
  name: string
}

/** Optional DILR-focused metrics on a study session */
export interface DilrMetrics {
  setsCompleted?: number
  /** 1 = struggling … 5 = confident */
  confidence?: 1 | 2 | 3 | 4 | 5
  accuracyPct?: number
}

export interface StudySession {
  id: string
  userId: UserId
  topicId: string
  hours: number
  date: string
  notes?: string
  createdAt: string
  dilr?: DilrMetrics
}

/** Daily self-update: what section you focused on today */
export interface DailyUpdate {
  id: string
  userId: UserId
  date: string
  section: SectionId
  note: string
  goalsMet?: boolean
  resourceUrls?: string[]
  createdAt: string
}

export interface TrackerState {
  users: Record<UserId, UserProfile>
  sessions: StudySession[]
  dailyUpdates: DailyUpdate[]
}

export interface ResourceLink {
  title: string
  url: string
  source: string
}
