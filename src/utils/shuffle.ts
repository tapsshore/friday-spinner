import type { Participant } from '../types'

// Fisher-Yates shuffle algorithm
export function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Weighted random selection using Fisher-Yates variant
export function weightedRandomSelect(participants: Participant[]): Participant | null {
  if (participants.length === 0) return null

  const totalWeight = participants.reduce((sum, p) => sum + p.weight, 0)
  let random = Math.random() * totalWeight

  for (const participant of participants) {
    random -= participant.weight
    if (random <= 0) {
      return participant
    }
  }

  return participants[participants.length - 1]
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36)
}
