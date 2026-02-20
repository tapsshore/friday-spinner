import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store/useStore'

export function FocusMode() {
  const { showFocusMode, isSpinning } = useStore()

  return (
    <AnimatePresence>
      {showFocusMode && isSpinning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 z-30 flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-20 h-20 mx-auto mb-6 border-4 border-white/20 border-t-white rounded-full"
            />
            <h2 className="text-3xl font-bold text-white mb-2">Spinning...</h2>
            <p className="text-white/60">Who will be selected?</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
