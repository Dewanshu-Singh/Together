import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Heart, Lock, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';

const PROFILES = [
  {
    username: 'dewanshu',
    label: 'Dewanshu',
    avatar: '🌙',
    tagline: 'Dark & Emerald',
    ring: 'from-emerald-500 to-teal-600',
  },
  {
    username: 'himshri',
    label: 'Himshri',
    avatar: '🌸',
    tagline: 'Dark & Pink',
    ring: 'from-pink-500 to-rose-600',
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [selectedUser, setSelectedUser] = useState('dewanshu');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isPink = selectedUser === 'himshri';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', selectedUser);
  }, [selectedUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(selectedUser, password);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <AnimatedBackground previewTheme={selectedUser} />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className="w-full max-w-md glass-card p-7 sm:p-8 relative overflow-hidden"
      >
        <div
          className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
            isPink ? 'via-pink-400/80' : 'via-emerald-400/80'
          }`}
        />

        <div className="text-center mb-7">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className={`w-16 h-16 mx-auto mb-4 rounded-2xl overflow-hidden border flex items-center justify-center shadow-lg ${
              isPink
                ? 'border-pink-400/45 shadow-pink-500/25'
                : 'border-emerald-400/45 shadow-emerald-500/25'
            }`}
          >
            <img src="/logo.png" alt="Together Logo" className="w-full h-full object-cover" />
          </motion.div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Together <span className={isPink ? 'text-pink-400' : 'text-emerald-400'}>❤️</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Two People. Two Schedules. One Shared Space.
          </p>
        </div>

        {/* Account Selector */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {PROFILES.map((p) => {
            const active = selectedUser === p.username;
            const pPink = p.username === 'himshri';
            return (
              <motion.button
                key={p.username}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  setSelectedUser(p.username);
                  setError('');
                }}
                className={`relative p-3.5 rounded-2xl border text-left transition-all ${
                  active
                    ? pPink
                      ? 'bg-pink-500/15 border-pink-400/60 shadow-[0_0_24px_rgba(236,72,153,0.22)]'
                      : 'bg-emerald-500/15 border-emerald-400/60 shadow-[0_0_24px_rgba(16,185,129,0.22)]'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${p.ring} flex items-center justify-center text-base shadow-md`}
                  >
                    {p.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{p.label}</div>
                    <div className="text-[10px] text-slate-400">{p.tagline}</div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
              <Lock className={`w-3.5 h-3.5 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
              Password for {selectedUser === 'dewanshu' ? 'Dewanshu' : 'Himshri'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your private password"
                className="input-dark pr-10"
                required
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3"
          >
            <span>{submitting ? 'Entering Space...' : 'Enter Our Space'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>

        <div className="mt-6 pt-4 border-t border-white/10 text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <Sparkles className={`w-3 h-3 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
            Private space exclusively for Dewanshu &amp; Himshri
          </p>
        </div>
      </motion.div>
    </div>
  );
}
