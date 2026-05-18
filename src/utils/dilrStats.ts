import { getSectionTopics } from '../data/topics'
import type { StudySession, UserId } from '../types'
import { formatHours } from './stats'

export interface DilrTopicProgress {
  topicId: string
  topicName: string
  hours: number
  sessions: number
  setsCompleted: number
  avgConfidence: number | null
  avgAccuracy: number | null
  lastStudied: string | null
}

export interface DilrUserProgress {
  totalHours: number
  totalSets: number
  topics: DilrTopicProgress[]
  topicsTouched: number
  topicsTotal: number
}

export function computeDilrProgress(sessions: StudySession[], userId: UserId): DilrUserProgress {
  const dilrTopics = getSectionTopics('dilr')
  const userSessions = sessions.filter((s) => {
    if (s.userId !== userId) return false
    return dilrTopics.some((t) => t.id === s.topicId)
  })

  const topics: DilrTopicProgress[] = dilrTopics.map((topic) => {
    const topicSessions = userSessions.filter((s) => s.topicId === topic.id)
    const hours = topicSessions.reduce((sum, s) => sum + s.hours, 0)
    const setsCompleted = topicSessions.reduce((sum, s) => sum + (s.dilr?.setsCompleted ?? 0), 0)

    const confidences = topicSessions
      .map((s) => s.dilr?.confidence)
      .filter((c): c is 1 | 2 | 3 | 4 | 5 => c != null)
    const accuracies = topicSessions
      .map((s) => s.dilr?.accuracyPct)
      .filter((a): a is number => a != null)

    const last = topicSessions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )[0]

    return {
      topicId: topic.id,
      topicName: topic.name,
      hours,
      sessions: topicSessions.length,
      setsCompleted,
      avgConfidence:
        confidences.length > 0
          ? confidences.reduce((a, b) => a + b, 0) / confidences.length
          : null,
      avgAccuracy:
        accuracies.length > 0
          ? accuracies.reduce((a, b) => a + b, 0) / accuracies.length
          : null,
      lastStudied: last?.date ?? null,
    }
  })

  const topicsTouched = topics.filter((t) => t.sessions > 0).length

  return {
    totalHours: topics.reduce((s, t) => s + t.hours, 0),
    totalSets: topics.reduce((s, t) => s + t.setsCompleted, 0),
    topics,
    topicsTouched,
    topicsTotal: dilrTopics.length,
  }
}

export function dilrCompletionPct(progress: DilrUserProgress): number {
  return Math.round((progress.topicsTouched / progress.topicsTotal) * 100)
}

export { formatHours }
