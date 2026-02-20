import { useEffect } from 'react'

interface KeyboardShortcuts {
  onSpin?: () => void
  onReset?: () => void
  onUndo?: () => void
}

export function useKeyboard({ onSpin, onReset, onUndo }: KeyboardShortcuts) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault()
          onSpin?.()
          break
        case 'KeyR':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
            onReset?.()
          }
          break
        case 'KeyZ':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
            onUndo?.()
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onSpin, onReset, onUndo])
}
