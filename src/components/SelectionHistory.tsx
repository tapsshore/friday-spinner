import { motion, AnimatePresence } from 'framer-motion'
import { History, Download } from 'lucide-react'
import { useStore } from '../store/useStore'
import { getInitials, getContrastColor } from '../utils/colors'
import { exportToCSV } from '../utils/export'

export function SelectionHistory() {
  const { history } = useStore()

  const handleExport = () => {
    exportToCSV(history)
  }

  if (history.length === 0) {
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <History className="w-5 h-5" />
          Selection Order
        </h3>
        <button
          onClick={handleExport}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm
                   bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300
                   hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {history.map((selection, index) => (
            <motion.div
              key={`${selection.participant.id}-${selection.timestamp}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50"
            >
              <span className="w-6 h-6 flex items-center justify-center rounded-full
                            bg-gray-200 dark:bg-gray-600 text-xs font-bold
                            text-gray-600 dark:text-gray-300">
                {index + 1}
              </span>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  backgroundColor: selection.participant.color,
                  color: getContrastColor(selection.participant.color)
                }}
              >
                {getInitials(selection.participant.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {selection.participant.name}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Round {selection.round} • {new Date(selection.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
