import { SECTIONS, TOPICS, type SectionId } from '../data/topics'
import type { StudySession, UserId } from '../types'

export interface UserStats {
  totalHours: number
  sessionCount: number
  avgHoursPerSession: number
  sectionHours: Record<SectionId, number>
  topicHours: Record<string, number>
  topicSessionCount: Record<string, number>
  topicAvgHours: Record<string, number>
  last7DaysHours: number
  streakDays: number
}

function emptySectionHours(): Record<SectionId, number> {
  return { varc: 0, dilr: 0, qa: 0 }
}

export function computeUserStats(
  sessions: StudySession[],
  userId: UserId,
): UserStats {
  const userSessions = sessions.filter((s) => s.userId === userId)
  const totalHours = userSessions.reduce((sum, s) => sum + s.hours, 0)
  const sessionCount = userSessions.length

  const sectionHours = emptySectionHours()
  const topicHours: Record<string, number> = {}
  const topicSessionCount: Record<string, number> = {}

  for (const session of userSessions) {
    const topic = TOPICS.find((t) => t.id === session.topicId)
    if (topic) sectionHours[topic.section] += session.hours
    topicHours[session.topicId] = (topicHours[session.topicId] ?? 0) + session.hours
    topicSessionCount[session.topicId] =
      (topicSessionCount[session.topicId] ?? 0) + 1
  }

  const topicAvgHours: Record<string, number> = {}
  for (const topic of TOPICS) {
    const count = topicSessionCount[topic.id] ?? 0
    topicAvgHours[topic.id] = count > 0 ? (topicHours[topic.id] ?? 0) / count : 0
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)

  const last7DaysHours = userSessions
    .filter((s) => new Date(s.date) >= weekAgo)
    .reduce((sum, s) => sum + s.hours, 0)

  const studyDates = new Set(
    userSessions.map((s) => s.date.slice(0, 10)),
  )
  let streakDays = 0
  const cursor = new Date(today)
  while (studyDates.has(cursor.toISOString().slice(0, 10))) {
    streakDays++
    cursor.setDate(cursor.getDate() - 1)
  }

  return {
    totalHours,
    sessionCount,
    avgHoursPerSession: sessionCount > 0 ? totalHours / sessionCount : 0,
    sectionHours,
    topicHours,
    topicSessionCount,
    topicAvgHours,
    last7DaysHours,
    streakDays,
  }
}

export function formatHours(h: number): string {
  if (h === 0) return '0h'
  if (h < 1) return `${Math.round(h * 60)}m`
  const hrs = Math.floor(h)
  const mins = Math.round((h - hrs) * 60)
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`
}

export function sectionMeta(section: SectionId) {
  return SECTIONS.find((s) => s.id === section)!
}
