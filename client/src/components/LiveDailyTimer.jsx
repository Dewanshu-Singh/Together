import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Moon, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { useSyncedTime } from '../context/TimeContext';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';

export default function LiveDailyTimer({ compact = false }) {
  const { user } = useAuth();
  const isPink = user?.username === 'himshri';

  const {
    time12,
    time24,
    weekday,
    displayDate,
    percentCompleted,
    remainingFormatted,
  } = useSyncedTime();
  const { socketConnected } = useAppData();
  const [use24h, setUse24h] = useState(false);

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card px-4 py-3 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
              isPink
                ? 'bg-pink-500/20 border-pink-400/35'
                : 'bg-emerald-500/20 border-emerald-400/35'
            }`}
          >
            <Clock className={`w-4 h-4 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
          </div>
          <div>
            <div className="font-mono text-base font-semibold tracking-tight text-white">
              {use24h ? time24 : time12}
            </div>
            <div className="text-[11px] text-slate-400">
              {weekday}, {displayDate} · IST
            </div>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <div className={`text-xs font-medium ${isPink ? 'text-pink-300' : 'text-emerald-300'}`}>
            {percentCompleted}% of day
          </div>
          <div className="text-[11px] text-slate-400">{remainingFormatted} left</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="glass-card relative overflow-hidden p-5 sm:p-6"
    >
      <div
        className={`absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent to-transparent ${
          isPink ? 'via-pink-400/70' : 'via-emerald-400/70'
        }`}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                isPink
                  ? 'bg-pink-500/15 text-pink-200 border-pink-400/25'
                  : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25'
              }`}
            >
              <Sparkles className={`w-3 h-3 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
              Live Synchronized Clock · Asia/Kolkata
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                socketConnected
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
              }`}
            >
              {socketConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {socketConnected ? 'Real-time Synced' : 'Reconnecting...'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap pt-1">
            <h2
              className={`font-mono text-2xl sm:text-4xl font-bold tracking-tight bg-clip-text text-transparent ${
                isPink
                  ? 'bg-gradient-to-r from-white via-pink-100 to-rose-300'
                  : 'bg-gradient-to-r from-white via-emerald-100 to-teal-300'
              }`}
            >
              {use24h ? time24 : time12}
            </h2>
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                isPink
                  ? 'bg-pink-500/15 text-pink-200 border-pink-400/25'
                  : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25'
              }`}
            >
              {weekday}, {displayDate}
            </span>
            <button
              onClick={() => setUse24h((v) => !v)}
              className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
              title="Toggle 12h / 24h format"
            >
              {use24h ? '24H' : '12H'}
            </button>
          </div>
        </div>

        {/* Day progress & midnight countdown */}
        <div className="flex-1 max-w-md space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Day Progress</span>
            <span className={`font-mono font-semibold ${isPink ? 'text-pink-300' : 'text-emerald-300'}`}>
              {percentCompleted}% completed
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-white/5 border border-white/10 overflow-hidden p-[1px]">
            <motion.div
              className={`h-full rounded-full ${
                isPink
                  ? 'bg-gradient-to-r from-pink-500 to-rose-400 shadow-[0_0_12px_rgba(236,72,153,0.6)]'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_12px_rgba(16,185,129,0.6)]'
              }`}
              initial={false}
              animate={{ width: `${Math.min(100, Math.max(1, percentCompleted))}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Moon className={`w-3.5 h-3.5 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
              Remaining until midnight
            </span>
            <span className="font-mono text-slate-200 font-medium">{remainingFormatted}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
