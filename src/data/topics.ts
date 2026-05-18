export type SectionId = 'varc' | 'dilr' | 'qa'

export interface Topic {
  id: string
  name: string
  section: SectionId
}

export const SECTIONS: { id: SectionId; name: string; color: string }[] = [
  { id: 'varc', name: 'VARC', color: '#f59e0b' },
  { id: 'dilr', name: 'DILR', color: '#8b5cf6' },
  { id: 'qa', name: 'QA', color: '#10b981' },
]

export const TOPICS: Topic[] = [
  { id: 'rc', name: 'Reading Comprehension', section: 'varc' },
  { id: 'para-jumbles', name: 'Para Jumbles', section: 'varc' },
  { id: 'para-summary', name: 'Para Summary', section: 'varc' },
  { id: 'odd-one-out', name: 'Odd One Out', section: 'varc' },
  { id: 'sentence-completion', name: 'Sentence Completion', section: 'varc' },
  { id: 'vocab', name: 'Vocabulary & Grammar', section: 'varc' },

  { id: 'di-tables', name: 'Tables & Charts (DI)', section: 'dilr' },
  { id: 'di-caselets', name: 'Caselets (DI)', section: 'dilr' },
  { id: 'arrangements', name: 'Arrangements & Puzzles', section: 'dilr' },
  { id: 'seating', name: 'Seating Arrangements', section: 'dilr' },
  { id: 'games', name: 'Games & Tournaments', section: 'dilr' },
  { id: 'networks', name: 'Routes & Networks', section: 'dilr' },

  { id: 'arithmetic', name: 'Arithmetic', section: 'qa' },
  { id: 'algebra', name: 'Algebra', section: 'qa' },
  { id: 'geometry', name: 'Geometry', section: 'qa' },
  { id: 'number-systems', name: 'Number Systems', section: 'qa' },
  { id: 'modern-math', name: 'P&C / Probability', section: 'qa' },
  { id: 'mensuration', name: 'Mensuration', section: 'qa' },
]

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id)
}

export function getSectionTopics(section: SectionId): Topic[] {
  return TOPICS.filter((t) => t.section === section)
}
