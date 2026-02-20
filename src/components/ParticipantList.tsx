import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Edit2, Check, User } from 'lucide-react'
import { useStore } from '../store/useStore'
import { getInitials, getContrastColor } from '../utils/colors'

interface ParticipantCardProps {
  participant: ReturnType<typeof useStore.getState>['participants'][0]
  isRemaining: boolean
}

function ParticipantCard({ participant, isRemaining }: ParticipantCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(participant.name)
  const [showWeight, setShowWeight] = useState(false)

  const { removeParticipant, editParticipant, setParticipantWeight, settings } = useStore()

  const handleSave = () => {
    if (editName.trim()) {
      editParticipant(participant.id, { name: editName.trim() })
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') {
      setEditName(participant.name)
      setIsEditing(false)
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      className={`group flex items-center gap-3 p-3 rounded-xl transition-all
                ${isRemaining
                  ? 'bg-white dark:bg-gray-800 shadow-md hover:shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-700/50 opacity-60'
                }`}
    >
      {/* Avatar */}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
        style={{ backgroundColor: participant.color, color: getContrastColor(participant.color) }}
      >
        {participant.avatar ? (
          <img
            src={participant.avatar}
            alt={participant.name}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          getInitials(participant.name)
        )}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            autoFocus
            className="w-full px-2 py-1 rounded border border-primary-500 bg-white dark:bg-gray-700
                     text-gray-900 dark:text-white focus:outline-none"
          />
        ) : (
          <div>
            <p className={`font-medium truncate ${
              isRemaining ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
            }`}>
              {participant.name}
            </p>
            {participant.timesSelected > 0 && (
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Selected {participant.timesSelected}x
              </p>
            )}
          </div>
        )}
      </div>

      {/* Weight indicator (if weighted mode) */}
      {settings.weightedMode && (
        <div className="flex items-center gap-1">
          {showWeight ? (
            <input
              type="range"
              min="1"
              max="5"
              value={participant.weight}
              onChange={(e) => setParticipantWeight(participant.id, Number(e.target.value))}
              onBlur={() => setShowWeight(false)}
              className="w-16 h-1"
            />
          ) : (
            <button
              onClick={() => setShowWeight(true)}
              className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-600
                       text-gray-600 dark:text-gray-300 hover:bg-gray-200
                       dark:hover:bg-gray-500 transition-colors"
              title="Adjust weight"
            >
              {participant.weight}x
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {isEditing ? (
          <button
            onClick={handleSave}
            className="p-1.5 rounded-lg text-green-500 hover:bg-green-50 dark:hover:bg-green-900/30"
          >
            <Check className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100
                     dark:hover:bg-gray-600 dark:hover:text-gray-200"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
        <button
          onClick={() => removeParticipant(participant.id)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50
                   dark:hover:bg-red-900/30"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}

export function ParticipantList() {
  const { participants, remaining } = useStore()

  const remainingIds = new Set(remaining.map(p => p.id))

  if (participants.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
        <User className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
        <p className="text-gray-500 dark:text-gray-400">
          No participants yet. Add some names above!
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-4 max-h-96 overflow-y-auto">
      <AnimatePresence mode="popLayout">
        <div className="space-y-2">
          {participants.map((participant) => (
            <ParticipantCard
              key={participant.id}
              participant={participant}
              isRemaining={remainingIds.has(participant.id)}
            />
          ))}
        </div>
      </AnimatePresence>
    </div>
  )
}
