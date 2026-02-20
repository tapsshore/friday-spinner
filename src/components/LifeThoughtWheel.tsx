import { useRef, useState } from 'react'
import { motion, useAnimation, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { useStore } from '../store/useStore'
import { useSound } from '../hooks/useSound'
import { getInitials, getContrastColor } from '../utils/colors'
import { BookHeart, RotateCcw } from 'lucide-react'

export function LifeThoughtWheel() {
  const controls = useAnimation()
  const wheelRef = useRef<SVGSVGElement>(null)
  const [currentRotation, setCurrentRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [displayParticipants, setDisplayParticipants] = useState<ReturnType<typeof getLifeThoughtPool>>([])

  const {
    participants,
    lifeThoughtHistory,
    lifeThoughtSelected,
    selectLifeThought,
    resetLifeThought,
    getLifeThoughtPool,
  } = useStore()
  const { playCelebration } = useSound()

  // Get the pool of eligible participants (those who haven't done Life Thought yet)
  const currentPool = getLifeThoughtPool()

  // Use frozen display list during/after spin, fallback to current pool
  const wheelParticipants = displayParticipants.length > 0 ? displayParticipants : currentPool

  const handleSpin = async () => {
    if (isSpinning || currentPool.length === 0) return

    // Freeze the current pool for this spin
    const frozenPool = [...currentPool]
    setDisplayParticipants(frozenPool)

    setIsSpinning(true)

    // Random selection from eligible pool
    const selectedIndex = Math.floor(Math.random() * frozenPool.length)
    const selectedParticipant = frozenPool[selectedIndex]

    // Calculate target angle
    const sliceAngle = 360 / frozenPool.length
    const sliceCenter = selectedIndex * sliceAngle + sliceAngle / 2

    // Add rotations for effect
    const fullRotations = 5 + Math.floor(Math.random() * 4)

    // Total rotation: full spins + offset to land on target
    const targetRotation = fullRotations * 360 + (360 - sliceCenter)
    const totalRotation = currentRotation + targetRotation - (currentRotation % 360)

    await controls.start({
      rotate: totalRotation,
      transition: {
        duration: 4 + Math.random() * 2,
        ease: [0.2, 0.8, 0.2, 1],
      },
    })

    setCurrentRotation(totalRotation)
    selectLifeThought(selectedParticipant) // This persists the selection
    setIsSpinning(false)
    playCelebration()

    // Confetti
    const defaults = { origin: { y: 0.7 }, zIndex: 9999 }
    confetti({ ...defaults, particleCount: 50, spread: 26, startVelocity: 55 })
    confetti({ ...defaults, particleCount: 40, spread: 60 })
    confetti({ ...defaults, particleCount: 70, spread: 100, decay: 0.91, scalar: 0.8 })
  }

  const handleReset = () => {
    resetLifeThought()
    setDisplayParticipants([])
    setCurrentRotation(0)
    controls.set({ rotate: 0 })
  }

  // Create wheel slices
  const createSlice = (index: number, total: number, participant: typeof wheelParticipants[0]) => {
    const angle = 360 / total
    const startAngle = index * angle
    const endAngle = startAngle + angle

    const startRad = (startAngle - 90) * (Math.PI / 180)
    const endRad = (endAngle - 90) * (Math.PI / 180)

    const radius = 150
    const innerRadius = 40
    const cx = 200
    const cy = 200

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

  const remainingCount = participants.length - lifeThoughtHistory.length
  const completedCount = lifeThoughtHistory.length

  return (
    <div className="relative flex flex-col items-center">
      {/* Title */}
      <div className="flex items-center gap-2 mb-2">
        <BookHeart className="w-6 h-6 text-pink-500" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Life Thought</h2>
        {lifeThoughtHistory.length > 0 && (
          <button
            onClick={handleReset}
            className="ml-2 p-1.5 rounded-lg text-gray-400 hover:text-pink-500 hover:bg-pink-50
                     dark:hover:bg-pink-900/20 transition-colors"
            title="Reset Life Thought history"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Who presents next week?</p>

      {/* Pointer */}
      <div className="absolute top-[88px] left-1/2 -translate-x-1/2 z-10 -mt-2">
        <svg width="40" height="40" viewBox="0 0 40 40">
          <polygon
            points="20,35 5,5 35,5"
            fill="currentColor"
            className="text-pink-500 drop-shadow-lg"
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
            className="text-pink-200 dark:text-pink-900"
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
            className="text-pink-500"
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
        {lifeThoughtSelected && !isSpinning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="mt-6 text-center"
          >
            <motion.div
              className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold shadow-lg"
              style={{ backgroundColor: lifeThoughtSelected.color, color: getContrastColor(lifeThoughtSelected.color) }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            >
              {lifeThoughtSelected.avatar ? (
                <img
                  src={lifeThoughtSelected.avatar}
                  alt={lifeThoughtSelected.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                getInitials(lifeThoughtSelected.name)
              )}
            </motion.div>
            <motion.h2
              className="text-3xl font-bold text-gray-900 dark:text-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {lifeThoughtSelected.name}
            </motion.h2>
            <motion.p
              className="text-pink-500 font-medium mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Life Thought presenter next week!
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {participants.length === 0 && (
        <p className="mt-6 text-gray-500 dark:text-gray-400 text-center">
          Add participants to start spinning!
        </p>
      )}

      {/* Stats */}
      <div className="mt-4 flex gap-4 text-sm text-gray-500 dark:text-gray-400">
        <span>{participants.length} total</span>
        <span>|</span>
        <span>{remainingCount} remaining</span>
        {completedCount > 0 && (
          <>
            <span>|</span>
            <span className="text-pink-500">{completedCount} done</span>
          </>
        )}
      </div>
    </div>
  )
}
