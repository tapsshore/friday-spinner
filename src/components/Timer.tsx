import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, Settings } from 'lucide-react'
import { useStore } from '../store/useStore'

interface TimerProps {
  onTimerEnd?: () => void
}

export function Timer({ onTimerEnd }: TimerProps) {
  const { settings, selected } = useStore()
  const [timeLeft, setTimeLeft] = useState(settings.timerDuration)
  const [isRunning, setIsRunning] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const intervalRef = useRef<number | null>(null)

  const totalTime = settings.timerDuration
  const progress = timeLeft / totalTime
  const circumference = 2 * Math.PI * 45

  // Reset and auto-start timer when a new speaker is selected
  useEffect(() => {
    setTimeLeft(settings.timerDuration)
    // Auto-start when someone is selected
    if (selected) {
      setIsRunning(true)
    } else {
      setIsRunning(false)
    }
  }, [settings.timerDuration, selected])

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setIsRunning(false)
            onTimerEnd?.()
            return 0
          }
          return t - 1
        })
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, onTimerEnd])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const toggleTimer = () => {
    setIsRunning(!isRunning)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(settings.timerDuration)
  }

  const getColor = () => {
    if (progress > 0.5) return 'text-green-500'
    if (progress > 0.25) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Speaker Timer</h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100
                   dark:hover:bg-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Timer display */}
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32">
          {/* Background circle */}
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-gray-200 dark:text-gray-700"
            />
            {/* Progress circle */}
            <motion.circle
              cx="64"
              cy="64"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              className={getColor()}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: circumference * (1 - progress) }}
              transition={{ duration: 0.5, ease: 'linear' }}
            />
          </svg>

          {/* Time display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-2xl font-bold ${getColor()}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-2 mt-4">
          <motion.button
            onClick={toggleTimer}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500 text-white
                     hover:bg-primary-600 transition-colors"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : 'Start'}
          </motion.button>
          <motion.button
            onClick={resetTimer}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300
                     hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Timer settings */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
        >
          <TimerSettings onClose={() => setShowSettings(false)} />
        </motion.div>
      )}
    </div>
  )
}

function TimerSettings({ onClose }: { onClose: () => void }) {
  const { settings, updateSettings } = useStore()
  const [duration, setDuration] = useState(settings.timerDuration)

  const presets = [60, 120, 180, 300]

  const handleSave = () => {
    updateSettings({ timerDuration: duration })
    onClose()
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
          Duration (seconds)
        </label>
        <input
          type="number"
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          min={10}
          max={600}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600
                   bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => setDuration(preset)}
            className={`px-3 py-1 rounded-lg text-sm transition-colors ${
              duration === preset
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {preset / 60}m
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="autoSpin"
          checked={settings.autoSpinOnTimerEnd}
          onChange={(e) => updateSettings({ autoSpinOnTimerEnd: e.target.checked })}
          className="rounded text-primary-500"
        />
        <label htmlFor="autoSpin" className="text-sm text-gray-600 dark:text-gray-400">
          Auto-spin when timer ends
        </label>
      </div>

      <button
        onClick={handleSave}
        className="w-full py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors"
      >
        Save
      </button>
    </div>
  )
}
