import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Participant, Selection, Settings, Theme, MeetingStats } from '../types'
import { shuffle, weightedRandomSelect, generateId } from '../utils/shuffle'
import { getColorForIndex } from '../utils/colors'

interface AppState {
  // Participants
  participants: Participant[]
  remaining: Participant[]
  selected: Participant | null
  history: Selection[]
  currentRound: number

  // UI State
  isSpinning: boolean
  showFocusMode: boolean
  theme: Theme

  // Settings
  settings: Settings

  // Meeting Stats
  meetingStats: MeetingStats

  // Questions for random question mode
  questions: string[]
  currentQuestion: string | null

  // Life Thought tracking
  lifeThoughtHistory: string[] // IDs of people who have done Life Thought
  lifeThoughtSelected: Participant | null // Currently selected for next week

  // Actions
  addParticipant: (name: string) => void
  addBulkParticipants: (names: string[]) => void
  removeParticipant: (id: string) => void
  editParticipant: (id: string, updates: Partial<Pick<Participant, 'name' | 'weight' | 'avatar'>>) => void
  setParticipantWeight: (id: string, weight: number) => void

  spin: () => Participant | null
  setSelected: (participant: Participant | null) => void
  setIsSpinning: (spinning: boolean) => void
  reset: () => void
  undoLast: () => void
  fullReset: () => void

  toggleTheme: () => void
  setShowFocusMode: (show: boolean) => void
  updateSettings: (settings: Partial<Settings>) => void

  startMeeting: () => void
  endMeeting: () => void

  setQuestions: (questions: string[]) => void
  getRandomQuestion: () => string | null

  initFromUrl: (names: string[]) => void

  // Life Thought actions
  selectLifeThought: (participant: Participant) => void
  resetLifeThought: () => void
  getLifeThoughtPool: () => Participant[]
}

const DEFAULT_SETTINGS: Settings = {
  timerDuration: 120,
  autoSpinOnTimerEnd: false,
  soundEnabled: true,
  focusModeEnabled: true,
  weightedMode: false,
  theme: 'fun',
}

const DEFAULT_QUESTIONS = [
  // Personal & Getting to Know You
  "When is your birthday?",
  "What's your favorite color?",
  "What's your favorite sport to watch or play?",
  "What makes you happy?",
  "What's your favorite food?",
  "What's your favorite movie of all time?",
  "What's your favorite book?",
  "What kind of music do you enjoy most?",
  "What's your favorite season and why?",
  "Do you have any pets? If so, what are their names?",
  "What's your favorite holiday?",
  "Where did you grow up?",
  "What's your favorite childhood memory?",
  "What's your dream vacation destination?",
  "What's the best trip you've ever taken?",
  "What hobbies do you enjoy outside of work?",
  "Are you a morning person or a night owl?",
  "What's your favorite way to relax?",
  "Coffee or tea?",
  "What's your favorite restaurant?",
  "Do you have any hidden talents?",
  "What's on your bucket list?",
  "What's the best gift you've ever received?",
  "What's your favorite TV show to binge?",
  "Do you prefer mountains or beaches?",
  "What's your favorite dessert?",
  "What languages do you speak?",
  "What's your favorite thing about where you live?",
  "Do you have any siblings?",
  "What's your go-to comfort food?",
  "What's the last concert you attended?",
  "What's your favorite game (board game, video game, etc.)?",
  "What did you want to be when you were a kid?",
  "What's a skill you'd love to learn?",
  "What's your favorite podcast or YouTube channel?",
  "Are you a cat person or a dog person?",
  "What's your favorite outdoor activity?",
  "What's your favorite indoor activity?",
  "What's the best meal you've ever had?",
  "What's your favorite snack?",
  "Do you collect anything?",
  "What's your favorite flower?",
  "What's your favorite animal?",
  "What's the best advice you've ever received?",
  "What makes you laugh the most?",
  "What's your favorite thing to do on a rainy day?",
  "What's your favorite ice cream flavor?",
  "What's your favorite pizza topping?",
  "What's your morning routine like?",
  "What's something that always cheers you up?",
  "What's your favorite scent?",
  "What's the most beautiful place you've visited?",
  "What's your favorite thing about yourself?",
  "What are you grateful for today?",
  "What's a fun fact about you that most people don't know?",
  "What's your favorite way to exercise?",
  "Do you prefer cooking at home or eating out?",
  "What's your favorite weekend activity?",
  "What's a movie you can watch over and over?",
  "What's your favorite thing to do with family?",
  "What's your favorite thing to do with friends?",
  "What song always puts you in a good mood?",
  "What's your favorite drink?",
  "What's your favorite fruit?",
  "What's your favorite vegetable?",
  "Do you prefer sunrise or sunset?",
  "What's your favorite thing about Fridays?",
  "What's a place you've always wanted to visit?",
  "What's your favorite childhood TV show?",
  "What's your favorite candy?",
]

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      participants: [],
      remaining: [],
      selected: null,
      history: [],
      currentRound: 1,
      isSpinning: false,
      showFocusMode: false,
      theme: 'light',
      settings: DEFAULT_SETTINGS,
      meetingStats: {
        totalDuration: 0,
        startTime: null,
        selectionsCount: 0,
      },
      questions: DEFAULT_QUESTIONS,
      currentQuestion: null,
      lifeThoughtHistory: [],
      lifeThoughtSelected: null,

      addParticipant: (name: string) => {
        const { participants, settings } = get()
        const newParticipant: Participant = {
          id: generateId(),
          name: name.trim(),
          weight: 1,
          color: getColorForIndex(participants.length, settings.theme),
          timesSelected: 0,
        }
        set(state => ({
          participants: [...state.participants, newParticipant],
          remaining: [...state.remaining, newParticipant],
        }))
      },

      addBulkParticipants: (names: string[]) => {
        const { participants, settings } = get()
        const newParticipants = names
          .map(name => name.trim())
          .filter(name => name.length > 0)
          .map((name, index) => ({
            id: generateId(),
            name,
            weight: 1,
            color: getColorForIndex(participants.length + index, settings.theme),
            timesSelected: 0,
          }))
        set(state => ({
          participants: [...state.participants, ...newParticipants],
          remaining: [...state.remaining, ...newParticipants],
        }))
      },

      removeParticipant: (id: string) => {
        set(state => ({
          participants: state.participants.filter(p => p.id !== id),
          remaining: state.remaining.filter(p => p.id !== id),
        }))
      },

      editParticipant: (id: string, updates) => {
        set(state => ({
          participants: state.participants.map(p =>
            p.id === id ? { ...p, ...updates } : p
          ),
          remaining: state.remaining.map(p =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }))
      },

      setParticipantWeight: (id: string, weight: number) => {
        set(state => ({
          participants: state.participants.map(p =>
            p.id === id ? { ...p, weight } : p
          ),
          remaining: state.remaining.map(p =>
            p.id === id ? { ...p, weight } : p
          ),
        }))
      },

      spin: () => {
        const { remaining, participants, settings, currentRound } = get()

        let pool = remaining.length > 0 ? remaining : participants
        if (pool.length === 0) return null

        // If remaining is empty, start new round
        if (remaining.length === 0) {
          pool = shuffle(participants)
          set({ currentRound: currentRound + 1 })
        }

        // Select participant
        const selected = settings.weightedMode
          ? weightedRandomSelect(pool)
          : pool[Math.floor(Math.random() * pool.length)]

        if (!selected) return null

        return selected
      },

      setSelected: (participant: Participant | null) => {
        if (!participant) {
          set({ selected: null, currentQuestion: null })
          return
        }

        const { remaining, participants, currentRound, questions } = get()

        // Pick a random question for this person
        const randomQuestion = questions.length > 0
          ? questions[Math.floor(Math.random() * questions.length)]
          : null

        // Update participant's times selected
        const updatedParticipants = participants.map(p =>
          p.id === participant.id ? { ...p, timesSelected: p.timesSelected + 1 } : p
        )

        // Remove from remaining
        let newRemaining = remaining.filter(p => p.id !== participant.id)

        // If remaining becomes empty after this selection, prepare for next round
        const newRound = newRemaining.length === 0 ? currentRound + 1 : currentRound
        if (newRemaining.length === 0) {
          newRemaining = shuffle(updatedParticipants)
        }

        // Create selection record
        const selection: Selection = {
          participant: { ...participant, timesSelected: participant.timesSelected + 1 },
          timestamp: Date.now(),
          round: currentRound,
        }

        set(state => ({
          selected: participant,
          currentQuestion: randomQuestion,
          participants: updatedParticipants,
          remaining: newRemaining,
          history: [...state.history, selection],
          currentRound: newRound,
          meetingStats: {
            ...state.meetingStats,
            selectionsCount: state.meetingStats.selectionsCount + 1,
          },
        }))
      },

      setIsSpinning: (spinning: boolean) => {
        const { settings } = get()
        set({
          isSpinning: spinning,
          showFocusMode: spinning && settings.focusModeEnabled,
        })
      },

      reset: () => {
        const { participants } = get()
        set({
          remaining: shuffle([...participants]),
          selected: null,
          currentRound: 1,
        })
      },

      undoLast: () => {
        const { history, participants } = get()
        if (history.length === 0) return

        const lastSelection = history[history.length - 1]
        const restoredParticipant = participants.find(
          p => p.id === lastSelection.participant.id
        )

        if (!restoredParticipant) return

        // Decrement times selected
        const updatedParticipants = participants.map(p =>
          p.id === restoredParticipant.id
            ? { ...p, timesSelected: Math.max(0, p.timesSelected - 1) }
            : p
        )

        set(state => ({
          history: state.history.slice(0, -1),
          remaining: [...state.remaining, restoredParticipant],
          selected: state.history.length > 1 ? state.history[state.history.length - 2].participant : null,
          participants: updatedParticipants,
          meetingStats: {
            ...state.meetingStats,
            selectionsCount: Math.max(0, state.meetingStats.selectionsCount - 1),
          },
        }))
      },

      fullReset: () => {
        set({
          participants: [],
          remaining: [],
          selected: null,
          history: [],
          currentRound: 1,
          meetingStats: {
            totalDuration: 0,
            startTime: null,
            selectionsCount: 0,
          },
        })
      },

      toggleTheme: () => {
        set(state => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        }))
      },

      setShowFocusMode: (show: boolean) => {
        set({ showFocusMode: show })
      },

      updateSettings: (newSettings: Partial<Settings>) => {
        set(state => ({
          settings: { ...state.settings, ...newSettings },
        }))
      },

      startMeeting: () => {
        set(state => ({
          meetingStats: {
            ...state.meetingStats,
            startTime: Date.now(),
          },
        }))
      },

      endMeeting: () => {
        set(state => ({
          meetingStats: {
            ...state.meetingStats,
            totalDuration: state.meetingStats.startTime
              ? Date.now() - state.meetingStats.startTime
              : 0,
            startTime: null,
          },
        }))
      },

      setQuestions: (questions: string[]) => {
        set({ questions })
      },

      getRandomQuestion: () => {
        const { questions } = get()
        if (questions.length === 0) return null
        return questions[Math.floor(Math.random() * questions.length)]
      },

      initFromUrl: (names: string[]) => {
        const { addBulkParticipants, participants } = get()
        if (participants.length === 0 && names.length > 0) {
          addBulkParticipants(names)
        }
      },

      selectLifeThought: (participant: Participant) => {
        const { lifeThoughtHistory, participants } = get()

        // Add to history
        let newHistory = [...lifeThoughtHistory, participant.id]

        // If everyone has been selected, reset the history (keep only current selection)
        if (newHistory.length >= participants.length) {
          newHistory = [participant.id]
        }

        set({
          lifeThoughtSelected: participant,
          lifeThoughtHistory: newHistory,
        })
      },

      resetLifeThought: () => {
        set({
          lifeThoughtHistory: [],
          lifeThoughtSelected: null,
        })
      },

      getLifeThoughtPool: () => {
        const { participants, lifeThoughtHistory } = get()
        // Filter out people who have already done Life Thought
        const pool = participants.filter(p => !lifeThoughtHistory.includes(p.id))
        // If everyone has done it, return all participants (fresh round)
        return pool.length > 0 ? pool : participants
      },
    }),
    {
      name: 'meeting-spin-selector',
      partialize: (state) => ({
        participants: state.participants,
        remaining: state.remaining,
        history: state.history,
        currentRound: state.currentRound,
        theme: state.theme,
        settings: state.settings,
        // Life Thought persistence - tracks who has presented
        lifeThoughtHistory: state.lifeThoughtHistory,
        // Don't persist questions - always use defaults
      }),
    }
  )
)
