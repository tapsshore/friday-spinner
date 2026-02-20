export interface Participant {
  id: string
  name: string
  avatar?: string
  weight: number
  color: string
  timesSelected: number
}

export interface Selection {
  participant: Participant
  timestamp: number
  round: number
}

export interface Settings {
  timerDuration: number
  autoSpinOnTimerEnd: boolean
  soundEnabled: boolean
  focusModeEnabled: boolean
  weightedMode: boolean
  theme: 'fun' | 'corporate' | 'minimal'
}

export interface MeetingStats {
  totalDuration: number
  startTime: number | null
  selectionsCount: number
}

export type Theme = 'light' | 'dark'
