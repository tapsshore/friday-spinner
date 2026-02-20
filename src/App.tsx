import { useEffect, useCallback } from 'react'
import { useStore } from './store/useStore'
import { useKeyboard } from './hooks/useKeyboard'
import { decodeParticipants } from './utils/share'

import { Header } from './components/Header'
import { SpinWheel } from './components/SpinWheel'
import { ParticipantManager } from './components/ParticipantManager'
import { ParticipantList } from './components/ParticipantList'
import { Controls } from './components/Controls'
import { Timer } from './components/Timer'
import { SelectionHistory } from './components/SelectionHistory'
import { Analytics } from './components/Analytics'
import { FocusMode } from './components/FocusMode'
import { LifeThoughtWheel } from './components/LifeThoughtWheel'

function App() {
  const {
    theme,
    isSpinning,
    participants,
    settings,
    reset,
    undoLast,
    initFromUrl,
    startMeeting,
  } = useStore()

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  // Load participants from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const encoded = params.get('participants')
    if (encoded) {
      const names = decodeParticipants(encoded)
      initFromUrl(names)
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [initFromUrl])

  // Start meeting timer when first participant is added
  useEffect(() => {
    if (participants.length > 0) {
      startMeeting()
    }
  }, [participants.length > 0, startMeeting])

  // Spin handler for wheel click
  const handleSpin = useCallback(() => {
    if (!isSpinning && participants.length > 0) {
      // Trigger spin by clicking on the wheel component
      const wheelElement = document.querySelector('[data-wheel]') as HTMLElement
      wheelElement?.click()
    }
  }, [isSpinning, participants.length])

  // Timer end handler
  const handleTimerEnd = useCallback(() => {
    if (settings.autoSpinOnTimerEnd && !isSpinning) {
      handleSpin()
    }
  }, [settings.autoSpinOnTimerEnd, isSpinning, handleSpin])

  // Keyboard shortcuts
  useKeyboard({
    onSpin: handleSpin,
    onReset: () => !isSpinning && reset(),
    onUndo: () => !isSpinning && undoLast(),
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors">
      <FocusMode />

      <div className="w-full px-4 py-8">
        <div className="max-w-[1800px] mx-auto">
          <Header />

          {/* Two Spinners Side by Side */}
          <div className="flex flex-col lg:flex-row gap-8 mb-8 justify-center">
            {/* Main Spinner - Who Speaks */}
            <div className="flex-1 max-w-2xl flex flex-col items-center justify-start space-y-6 bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Who Speaks Next?</h2>
              </div>
              <div data-wheel>
                <SpinWheel />
              </div>
              <Controls onSpin={handleSpin} />

              {/* Keyboard shortcuts hint */}
              <div className="text-center text-sm text-gray-400 dark:text-gray-500">
                <p>
                  Press <kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-xs">Space</kbd> to spin,{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-xs">R</kbd> to reset,{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-xs">Z</kbd> to undo
                </p>
              </div>
            </div>

            {/* Life Thought Spinner */}
            <div className="flex-1 max-w-2xl flex flex-col items-center justify-start bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
              <LifeThoughtWheel />
            </div>
          </div>

          {/* Bottom sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* Participant management */}
            <div className="space-y-6">
              <ParticipantManager />
              <ParticipantList />
            </div>

            {/* Timer */}
            <div className="space-y-6">
              <Timer onTimerEnd={handleTimerEnd} />
            </div>

            {/* History */}
            <div className="space-y-6">
              <SelectionHistory />
            </div>

            {/* Stats */}
            <div className="space-y-6">
              <Analytics />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
