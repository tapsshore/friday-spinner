import { useMemo } from 'react'
import { BarChart3, Clock, Users, Trophy } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDuration } from '../utils/export'

export function Analytics() {
  const { participants, history, meetingStats, currentRound } = useStore()

  const stats = useMemo(() => {
    const totalSelections = history.length
    const mostSelected = participants.reduce(
      (max, p) => (p.timesSelected > (max?.timesSelected || 0) ? p : max),
      null as typeof participants[0] | null
    )

    return {
      totalSelections,
      currentRound,
      mostSelected,
      participantsCount: participants.length,
      duration: meetingStats.startTime
        ? Date.now() - meetingStats.startTime
        : meetingStats.totalDuration,
    }
  }, [participants, history, meetingStats, currentRound])

  if (participants.length === 0) {
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5" />
        Meeting Stats
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-900/30">
          <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 mb-1">
            <Users className="w-4 h-4" />
            <span className="text-xs font-medium">Participants</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.participantsCount}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-accent-50 dark:bg-accent-900/30">
          <div className="flex items-center gap-2 text-accent-600 dark:text-accent-400 mb-1">
            <BarChart3 className="w-4 h-4" />
            <span className="text-xs font-medium">Selections</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.totalSelections}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/30">
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
            <Trophy className="w-4 h-4" />
            <span className="text-xs font-medium">Current Round</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.currentRound}
          </p>
        </div>

        {stats.duration > 0 && (
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/30">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-medium">Duration</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatDuration(stats.duration)}
            </p>
          </div>
        )}
      </div>

      {stats.mostSelected && stats.mostSelected.timesSelected > 0 && (
        <div className="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Most Selected</p>
          <p className="font-medium text-gray-900 dark:text-white">
            {stats.mostSelected.name} ({stats.mostSelected.timesSelected}x)
          </p>
        </div>
      )}
    </div>
  )
}
