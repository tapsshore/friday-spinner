import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Users, Upload, Link2, Check } from 'lucide-react'
import { useStore } from '../store/useStore'
import { getShareableUrl, copyToClipboard } from '../utils/share'

export function ParticipantManager() {
  const [name, setName] = useState('')
  const [bulkMode, setBulkMode] = useState(false)
  const [bulkNames, setBulkNames] = useState('')
  const [copied, setCopied] = useState(false)

  const { addParticipant, addBulkParticipants, participants } = useStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim()) {
      addParticipant(name)
      setName('')
    }
  }

  const handleBulkAdd = () => {
    const names = bulkNames
      .split(/[,\n]/)
      .map(n => n.trim())
      .filter(n => n.length > 0)

    if (names.length > 0) {
      addBulkParticipants(names)
      setBulkNames('')
      setBulkMode(false)
    }
  }

  const handleShare = async () => {
    const url = getShareableUrl(participants)
    await copyToClipboard(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Users className="w-5 h-5" />
          Participants
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setBulkMode(!bulkMode)}
            className={`p-2 rounded-lg transition-colors ${
              bulkMode
                ? 'bg-primary-100 text-primary-600 dark:bg-primary-900 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
            title="Bulk add"
          >
            <Upload className="w-4 h-4" />
          </button>
          {participants.length > 0 && (
            <button
              onClick={handleShare}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Copy shareable link"
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Link2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {bulkMode ? (
          <motion.div
            key="bulk"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <textarea
              value={bulkNames}
              onChange={(e) => setBulkNames(e.target.value)}
              placeholder="Enter names separated by commas or new lines:
John Doe
Jane Smith
Bob Wilson"
              className="w-full h-32 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600
                       bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white
                       placeholder-gray-400 resize-none focus:outline-none focus:ring-2
                       focus:ring-primary-500 focus:border-transparent"
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleBulkAdd}
                disabled={!bulkNames.trim()}
                className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300
                         dark:disabled:bg-gray-600 text-white py-2 px-4 rounded-lg
                         font-medium transition-colors"
              >
                Add All
              </button>
              <button
                onClick={() => {
                  setBulkMode(false)
                  setBulkNames('')
                }}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600
                         text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700
                         transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="single"
            onSubmit={handleSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter participant name..."
              className="flex-1 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-600
                       bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white
                       placeholder-gray-400 focus:outline-none focus:ring-2
                       focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!name.trim()}
              className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300
                       dark:disabled:bg-gray-600 text-white p-3 rounded-lg
                       transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
