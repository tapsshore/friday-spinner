import { ThemeToggle } from './ThemeToggle'
import { SettingsPanel } from './SettingsPanel'
import { Sparkles } from 'lucide-react'

export function Header() {
  return (
    <header className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500
                      flex items-center justify-center shadow-lg">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Meeting Spin Selector
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Who's next to speak?
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <SettingsPanel />
      </div>
    </header>
  )
}
