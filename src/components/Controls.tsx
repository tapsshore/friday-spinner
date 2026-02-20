import { motion } from 'framer-motion'
import { RotateCcw, Undo2, Trash2, Play } from 'lucide-react'
import { useStore } from '../store/useStore'

interface ControlsProps {
  onSpin: () => void
}

export function Controls({ onSpin }: ControlsProps) {
  const { isSpinning, participants, history, reset, undoLast, fullReset } = useStore()

  const canSpin = participants.length > 0 && !isSpinning
  const canUndo = history.length > 0 && !isSpinning
  const canReset = history.length > 0 && !isSpinning

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* Main Spin Button */}
      <motion.button
        onClick={onSpin}
        disabled={!canSpin}
        whileHover={{ scale: canSpin ? 1.05 : 1 }}
        whileTap={{ scale: canSpin ? 0.95 : 1 }}
        className={`flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg
                  shadow-lg transition-all ${
                    canSpin
                      ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:shadow-xl'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                  }`}
      >
        <Play className="w-5 h-5" />
        {isSpinning ? 'Spinning...' : 'Spin!'}
      </motion.button>

      {/* Secondary Controls */}
      <div className="flex gap-2">
        <motion.button
          onClick={undoLast}
          disabled={!canUndo}
          whileHover={{ scale: canUndo ? 1.05 : 1 }}
          whileTap={{ scale: canUndo ? 0.95 : 1 }}
          className={`p-3 rounded-xl transition-all ${
            canUndo
              ? 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 shadow-md hover:shadow-lg'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed'
          }`}
          title="Undo last selection (Z)"
        >
          <Undo2 className="w-5 h-5" />
        </motion.button>

        <motion.button
          onClick={reset}
          disabled={!canReset}
          whileHover={{ scale: canReset ? 1.05 : 1 }}
          whileTap={{ scale: canReset ? 0.95 : 1 }}
          className={`p-3 rounded-xl transition-all ${
            canReset
              ? 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 shadow-md hover:shadow-lg'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed'
          }`}
          title="Reset round (R)"
        >
          <RotateCcw className="w-5 h-5" />
        </motion.button>

        <motion.button
          onClick={fullReset}
          disabled={participants.length === 0 || isSpinning}
          whileHover={{ scale: participants.length > 0 && !isSpinning ? 1.05 : 1 }}
          whileTap={{ scale: participants.length > 0 && !isSpinning ? 0.95 : 1 }}
          className={`p-3 rounded-xl transition-all ${
            participants.length > 0 && !isSpinning
              ? 'bg-white dark:bg-gray-800 text-red-500 shadow-md hover:shadow-lg hover:bg-red-50 dark:hover:bg-red-900/20'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed'
          }`}
          title="Clear all"
        >
          <Trash2 className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  )
}
