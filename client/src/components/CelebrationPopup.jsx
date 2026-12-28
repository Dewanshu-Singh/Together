import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';

export default function CelebrationPopup() {
  const { celebration } = useAppData();
  const { user } = useAuth();
  const isPink = user?.username === 'himshri';

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] pointer-events-none">
      <AnimatePresence mode="wait">
        {celebration && (
          <motion.div
            key={celebration.id}
            initial={{ opacity: 0, y: -24, scale: 0.75 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full text-white font-display font-bold text-sm sm:text-base border border-white/25 ${
              isPink
                ? 'bg-gradient-to-r from-pink-600 via-rose-500 to-fuchsia-500 shadow-[0_12px_35px_-6px_rgba(236,72,153,0.65)]'
                : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 shadow-[0_12px_35px_-6px_rgba(16,185,129,0.65)]'
            }`}
          >
            <motion.span
              animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.25, 1] }}
              transition={{ duration: 0.6 }}
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
            </motion.span>
            <span>{celebration.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
