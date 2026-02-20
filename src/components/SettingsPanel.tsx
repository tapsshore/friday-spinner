import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, Volume2, VolumeX, Focus, Scale, Palette, MessageCircleQuestion, X } from 'lucide-react'
import { useStore } from '../store/useStore'

export function SettingsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const { settings, updateSettings, questions, setQuestions } = useStore()
  const [newQuestion, setNewQuestion] = useState('')

  const handleAddQuestion = () => {
    if (newQuestion.trim()) {
      setQuestions([...questions, newQuestion.trim()])
      setNewQuestion('')
    }
  }

  const handleRemoveQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="p-2 rounded-xl bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
        aria-label="Settings"
      >
        <Settings className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              className="fixed right-0 top-0 h-full w-80 bg-white dark:bg-gray-800 shadow-2xl z-50
                       overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600
                             hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Sound */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                      {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      Sound
                    </h3>
                    <label className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                      <span className="text-gray-700 dark:text-gray-300">Enable sounds</span>
                      <input
                        type="checkbox"
                        checked={settings.soundEnabled}
                        onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                        className="rounded text-primary-500"
                      />
                    </label>
                  </div>

                  {/* Focus Mode */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                      <Focus className="w-4 h-4" />
                      Focus Mode
                    </h3>
                    <label className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                      <span className="text-gray-700 dark:text-gray-300">Hide controls during spin</span>
                      <input
                        type="checkbox"
                        checked={settings.focusModeEnabled}
                        onChange={(e) => updateSettings({ focusModeEnabled: e.target.checked })}
                        className="rounded text-primary-500"
                      />
                    </label>
                  </div>

                  {/* Weighted Mode */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                      <Scale className="w-4 h-4" />
                      Weighted Mode
                    </h3>
                    <label className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                      <span className="text-gray-700 dark:text-gray-300">Enable weighted selection</span>
                      <input
                        type="checkbox"
                        checked={settings.weightedMode}
                        onChange={(e) => updateSettings({ weightedMode: e.target.checked })}
                        className="rounded text-primary-500"
                      />
                    </label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      When enabled, participants can have different probabilities of being selected.
                    </p>
                  </div>

                  {/* Theme Style */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      Visual Theme
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {(['fun', 'corporate', 'minimal'] as const).map((theme) => (
                        <button
                          key={theme}
                          onClick={() => updateSettings({ theme })}
                          className={`p-2 rounded-lg text-sm capitalize transition-colors ${
                            settings.theme === theme
                              ? 'bg-primary-500 text-white'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }`}
                        >
                          {theme}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Random Questions */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                      <MessageCircleQuestion className="w-4 h-4" />
                      Random Questions
                    </h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
                      {questions.map((q, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm"
                        >
                          <span className="flex-1 text-gray-700 dark:text-gray-300">{q}</span>
                          <button
                            onClick={() => handleRemoveQuestion(i)}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newQuestion}
                        onChange={(e) => setNewQuestion(e.target.value)}
                        placeholder="Add a question..."
                        onKeyDown={(e) => e.key === 'Enter' && handleAddQuestion()}
                        className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-600
                                 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                      <button
                        onClick={handleAddQuestion}
                        className="px-3 py-2 rounded-lg bg-primary-500 text-white text-sm hover:bg-primary-600"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
