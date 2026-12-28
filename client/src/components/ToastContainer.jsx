import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

export default function ToastContainer() {
  const { toasts } = useAppData();

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            className={`glass-card px-4 py-2.5 flex items-center gap-2.5 text-xs font-medium shadow-xl pointer-events-auto border ${
              t.type === 'error'
                ? 'border-rose-500/40 text-rose-200 bg-rose-950/80'
                : t.type === 'success'
                ? 'border-emerald-500/40 text-emerald-200 bg-emerald-950/75'
                : 'border-white/20 text-slate-100'
            }`}
          >
            {t.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : t.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-slate-300 shrink-0" />
            )}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
