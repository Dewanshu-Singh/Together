import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Calendar,
  Heart,
  LayoutDashboard,
  LogOut,
  NotebookPen,
  Settings,
  Target,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getOwnerTheme } from '../lib/theme';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'my-schedule', label: 'My Schedule', icon: User },
  { id: 'our-schedule', label: 'Our Schedule', icon: Users },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'goals', label: 'Shared Goals', icon: Target },
  { id: 'notes', label: 'Daily Notes', icon: NotebookPen },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) {
  const { user, partner, logout } = useAuth();
  const isPink = user?.username === 'himshri';

  const content = (
    <div className="flex flex-col h-full p-4">
      {/* Brand */}
      <div className="flex items-center justify-between px-2 py-3 mb-4">
        <div className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
            transition={{ duration: 0.4 }}
            className={`w-10 h-10 rounded-xl overflow-hidden border flex items-center justify-center shadow-lg ${
              isPink
                ? 'border-pink-400/40 shadow-pink-500/20'
                : 'border-emerald-400/40 shadow-emerald-500/20'
            }`}
          >
            <img src="/logo.png" alt="Together Logo" className="w-full h-full object-cover" />
          </motion.div>
          <div>
            <h1 className="font-display font-bold text-base tracking-tight text-white leading-none">
              Together <span className={isPink ? 'text-pink-400' : 'text-emerald-400'}>❤️</span>
            </h1>
            <p className="text-[11px] text-slate-400 mt-0.5">Our Daily Space</p>
          </div>
        </div>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Couple Status Pill */}
      <div className="rounded-2xl p-3 mb-5 border border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-400 font-medium">Connected Space</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
              isPink
                ? 'bg-pink-500/15 text-pink-200 border-pink-400/25'
                : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25'
            }`}
          >
            Private
          </span>
        </div>
        <div className="space-y-2">
          {[user, partner].filter(Boolean).map((u) => {
            const uTheme = getOwnerTheme(u.username);
            return (
              <div key={u._id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center text-xs ${uTheme.avatarBox}`}
                  >
                    {u.avatar || u.displayName[0]}
                  </span>
                  <span className="text-xs font-medium text-slate-200">
                    {u.displayName}
                    {user && u._id === user._id && (
                      <span className={`text-[10px] ml-1 ${uTheme.accentText}`}>(You)</span>
                    )}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-[10px]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      u.isOnline ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-500'
                    }`}
                  />
                  <span className={u.isOnline ? 'text-emerald-300' : 'text-slate-500'}>
                    {u.isOnline
                      ? 'Online'
                      : u.lastSeen
                      ? `Last ${new Date(u.lastSeen).toLocaleTimeString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}`
                      : 'Offline'}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setActiveTab(item.id);
                setMobileOpen(false);
              }}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className={`absolute inset-0 rounded-xl border ${
                    isPink
                      ? 'bg-gradient-to-r from-pink-600/30 to-rose-600/20 border-pink-400/35 shadow-[0_0_20px_rgba(236,72,153,0.18)]'
                      : 'bg-gradient-to-r from-emerald-600/30 to-teal-600/20 border-emerald-400/35 shadow-[0_0_20px_rgba(16,185,129,0.18)]'
                  }`}
                />
              )}
              <Icon
                className={`w-4 h-4 relative z-10 ${
                  isActive ? (isPink ? 'text-pink-300' : 'text-emerald-300') : ''
                }`}
              />
              <span className="relative z-10">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      {/* Footer / Current User + Logout */}
      <div className="pt-4 mt-4 border-t border-white/10 space-y-2">
        {user && (
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
            <span className="text-base">{user.avatar}</span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">{user.displayName}</div>
              <div className="text-[10px] text-slate-400">Signed in</div>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/10 bg-black/45 backdrop-blur-2xl h-screen sticky top-0">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative w-72 max-w-[85vw] bg-[#0b0b0f] border-r border-white/10 h-full z-10 shadow-2xl"
          >
            {content}
          </motion.aside>
        </div>
      )}
    </>
  );
}
