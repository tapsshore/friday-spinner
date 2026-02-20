import type { Participant } from '../types'

export function encodeParticipants(participants: Participant[]): string {
  const names = participants.map(p => p.name)
  return btoa(encodeURIComponent(JSON.stringify(names)))
}

export function decodeParticipants(encoded: string): string[] {
  try {
    return JSON.parse(decodeURIComponent(atob(encoded)))
  } catch {
    return []
  }
}

export function getShareableUrl(participants: Participant[]): string {
  const encoded = encodeParticipants(participants)
  const url = new URL(window.location.href)
  url.searchParams.set('participants', encoded)
  return url.toString()
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}
