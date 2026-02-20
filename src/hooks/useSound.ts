import { useCallback, useRef } from 'react'
import { useStore } from '../store/useStore'

// Simple audio context for generating sounds
let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

export function useSound() {
  const soundEnabled = useStore(state => state.settings.soundEnabled)
  const oscillatorRef = useRef<OscillatorNode | null>(null)

  const playTick = useCallback(() => {
    if (!soundEnabled) return

    try {
      const ctx = getAudioContext()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.value = 800
      oscillator.type = 'sine'
      gainNode.gain.value = 0.1

      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + 0.05)
    } catch (e) {
      // Audio not supported
    }
  }, [soundEnabled])

  const playCelebration = useCallback(() => {
    if (!soundEnabled) return

    try {
      const ctx = getAudioContext()

      // Play a celebration melody
      const notes = [523.25, 659.25, 783.99, 1046.50] // C5, E5, G5, C6
      const duration = 0.15

      notes.forEach((freq, i) => {
        const oscillator = ctx.createOscillator()
        const gainNode = ctx.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(ctx.destination)

        oscillator.frequency.value = freq
        oscillator.type = 'sine'
        gainNode.gain.value = 0.2
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (i + 1) * duration + duration)

        oscillator.start(ctx.currentTime + i * duration)
        oscillator.stop(ctx.currentTime + (i + 1) * duration + duration)
      })
    } catch (e) {
      // Audio not supported
    }
  }, [soundEnabled])

  const playSpinLoop = useCallback(() => {
    if (!soundEnabled) return () => {}

    try {
      const ctx = getAudioContext()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.frequency.value = 200
      oscillator.type = 'triangle'
      gainNode.gain.value = 0.05

      oscillatorRef.current = oscillator
      oscillator.start()

      return () => {
        try {
          oscillator.stop()
          oscillatorRef.current = null
        } catch (e) {
          // Already stopped
        }
      }
    } catch (e) {
      return () => {}
    }
  }, [soundEnabled])

  const stopSpinLoop = useCallback(() => {
    if (oscillatorRef.current) {
      try {
        oscillatorRef.current.stop()
        oscillatorRef.current = null
      } catch (e) {
        // Already stopped
      }
    }
  }, [])

  return {
    playTick,
    playCelebration,
    playSpinLoop,
    stopSpinLoop,
  }
}
