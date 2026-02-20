import { useRef, useState } from 'react'
import { motion, useAnimation, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useStore } from '../store/useStore'
import { useSound } from '../hooks/useSound'
import { getInitials, getContrastColor } from '../utils/colors'

interface SpinWheelProps {
  onSpinStart?: () => void
  onSpinEnd?: (participant: ReturnType<typeof useStore.getState>['participants'][0]) => void
}

export function SpinWheel({ onSpinStart, onSpinEnd }: SpinWheelProps) {
  const controls = useAnimation()
  const wheelRef = useRef<SVGSVGElement>(null)
  const [currentRotation, setCurrentRotation] = useState(0)
  // Keep a frozen copy of participants for the wheel display
  // This prevents the wheel from re-rendering when someone is removed after selection
  const [displayParticipants, setDisplayParticipants] = useState<typeof participants>([])

  const {
    remaining,
    participants,
    selected,
    isSpinning,
    spin,
    setSelected,
    setIsSpinning,
    currentQuestion,
  } = useStore()

  const { playCelebration } = useSound()

  // Current pool of participants (remaining or all)
  const currentPool = remaining.length > 0 ? remaining : participants

  // Use displayParticipants for rendering (frozen during/after spin)
  // Fall back to currentPool if displayParticipants is empty
  const wheelParticipants = displayParticipants.length > 0 ? displayParticipants : currentPool

  const handleSpin = async () => {
    if (isSpinning || currentPool.length === 0) return

    // Freeze the current participants for this spin
    const frozenParticipants = [...currentPool]
    setDisplayParticipants(frozenParticipants)

    setIsSpinning(true)
    onSpinStart?.()

    // Get the selected participant
    const selectedParticipant = spin()
    if (!selectedParticipant) {
      setIsSpinning(false)
      return
    }

    // Calculate the target angle using the FROZEN participants list
    // The wheel is drawn with slice 0 starting at the top (12 o'clock)
    // CSS rotate() goes clockwise for positive values
    // We want the selected slice's CENTER to end up at the top (under the pointer)
    const index = frozenParticipants.findIndex(p => p.id === selectedParticipant.id)
    const sliceAngle = 360 / frozenParticipants.length

    // Slice N's center is at: N * sliceAngle + sliceAngle/2 degrees from the top (clockwise)
    // To bring it to the top, we rotate counter-clockwise, but CSS positive = clockwise
    // So we need: 360 - (N * sliceAngle + sliceAngle/2) to go the "long way" clockwise
    const sliceCenter = index * sliceAngle + sliceAngle / 2

    // Add multiple full rotations for dramatic effect (5-8 rotations)
    const fullRotations = 5 + Math.floor(Math.random() * 4)

    // Total rotation: full spins + offset to land on target
    // We subtract sliceCenter because we want that position to come to 0 (top)
    const targetRotation = fullRotations * 360 + (360 - sliceCenter)
    const totalRotation = currentRotation + targetRotation - (currentRotation % 360)

    // Animate the wheel
    await controls.start({
      rotate: totalRotation,
      transition: {
        duration: 4 + Math.random() * 2,
        ease: [0.2, 0.8, 0.2, 1], // Custom easing for realistic spin
      },
    })

    setCurrentRotation(totalRotation)
    setSelected(selectedParticipant)
    setIsSpinning(false)

    // Celebration effects
    playCelebration()
    fireConfetti()

    onSpinEnd?.(selectedParticipant)
  }

  const fireConfetti = () => {
    const count = 200
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    }

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      })
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    })
    fire(0.2, {
      spread: 60,
    })
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    })
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    })
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    })
  }

  // Create wheel slices
  const createSlice = (index: number, total: number, participant: typeof wheelParticipants[0]) => {
    const angle = 360 / total
    const startAngle = index * angle
    const endAngle = startAngle + angle

    // Convert to radians
    const startRad = (startAngle - 90) * (Math.PI / 180)
    const endRad = (endAngle - 90) * (Math.PI / 180)

    const radius = 150
    const innerRadius = 40
    const cx = 200
    const cy = 200

    // Calculate arc points
    const x1 = cx + radius * Math.cos(startRad)
    const y1 = cy + radius * Math.sin(startRad)
    const x2 = cx + radius * Math.cos(endRad)
    const y2 = cy + radius * Math.sin(endRad)
    const x3 = cx + innerRadius * Math.cos(endRad)
    const y3 = cy + innerRadius * Math.sin(endRad)
    const x4 = cx + innerRadius * Math.cos(startRad)
    const y4 = cy + innerRadius * Math.sin(startRad)

    const largeArcFlag = angle > 180 ? 1 : 0

    const pathData = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
      'Z',
    ].join(' ')

    // Calculate text position
    const midAngle = (startAngle + endAngle) / 2 - 90
    const midRad = midAngle * (Math.PI / 180)
    const textRadius = (radius + innerRadius) / 2 + 20
    const textX = cx + textRadius * Math.cos(midRad)
    const textY = cy + textRadius * Math.sin(midRad)

    return (
      <g key={participant.id}>
        <path
          d={pathData}
          fill={participant.color}
          stroke="#fff"
          strokeWidth="2"
          className="transition-all duration-200"
        />
        <text
          x={textX}
          y={textY}
          fill={getContrastColor(participant.color)}
          fontSize="12"
          fontWeight="600"
          textAnchor="middle"
          dominantBaseline="middle"
          transform={`rotate(${midAngle + 90}, ${textX}, ${textY})`}
          className="pointer-events-none select-none"
        >
          {participant.name.length > 10 ? getInitials(participant.name) : participant.name}
        </text>
      </g>
    )
  }

  return (
    <div className="relative flex flex-col items-center">
      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 -mt-2">
        <svg width="40" height="40" viewBox="0 0 40 40">
          <polygon
            points="20,35 5,5 35,5"
            fill="currentColor"
            className="text-primary-600 dark:text-primary-400 drop-shadow-lg"
          />
        </svg>
      </div>

      {/* Wheel */}
      <motion.div
        animate={controls}
        className="cursor-pointer"
        onClick={handleSpin}
      >
        <svg
          ref={wheelRef}
          width="400"
          height="400"
          viewBox="0 0 400 400"
          className="drop-shadow-2xl"
        >
          {/* Outer ring */}
          <circle
            cx="200"
            cy="200"
            r="155"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-gray-300 dark:text-gray-600"
          />

          {/* Slices */}
          {wheelParticipants.length > 0 ? (
            wheelParticipants.map((participant, index) =>
              createSlice(index, wheelParticipants.length, participant)
            )
          ) : (
            <circle cx="200" cy="200" r="150" fill="#e5e7eb" />
          )}

          {/* Center circle */}
          <circle
            cx="200"
            cy="200"
            r="40"
            fill="currentColor"
            className="text-white dark:text-gray-800"
            stroke="currentColor"
            strokeWidth="4"
          />
          <circle
            cx="200"
            cy="200"
            r="35"
            fill="currentColor"
            className="text-primary-600 dark:text-primary-500"
          />

          {/* Center text */}
          <text
            x="200"
            y="200"
            fill="white"
            fontSize="12"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="middle"
            className="pointer-events-none select-none"
          >
            {isSpinning ? 'SPINNING...' : 'SPIN'}
          </text>
        </svg>
      </motion.div>

      {/* Selected person display */}
      <AnimatePresence>
        {selected && !isSpinning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="mt-6 text-center"
          >
            <motion.div
              className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold shadow-lg"
              style={{ backgroundColor: selected.color, color: getContrastColor(selected.color) }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            >
              {selected.avatar ? (
                <img
                  src={selected.avatar}
                  alt={selected.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                getInitials(selected.name)
              )}
            </motion.div>
            <motion.h2
              className="text-3xl font-bold text-gray-900 dark:text-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {selected.name}
            </motion.h2>
            <motion.p
              className="text-gray-500 dark:text-gray-400 mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Your turn to speak!
            </motion.p>

            {/* Random Question */}
            {currentQuestion && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-4 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10
                         dark:from-purple-500/20 dark:to-pink-500/20 rounded-xl border
                         border-purple-200 dark:border-purple-800 max-w-md mx-auto"
              >
                <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold mb-1">
                  YOUR QUESTION:
                </p>
                <p className="text-lg font-medium text-gray-800 dark:text-gray-100">
                  "{currentQuestion}"
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {wheelParticipants.length === 0 && (
        <p className="mt-6 text-gray-500 dark:text-gray-400 text-center">
          Add participants to start spinning!
        </p>
      )}

      {/* Stats */}
      <div className="mt-4 flex gap-4 text-sm text-gray-500 dark:text-gray-400">
        <span>{participants.length} total</span>
        <span>|</span>
        <span>{remaining.length} remaining</span>
      </div>
    </div>
  )
}
