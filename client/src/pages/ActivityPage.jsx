import { motion } from 'framer-motion';
import { Activity, CheckCircle2, Flame, PlusCircle, Sparkles, Target } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { getOwnerTheme } from '../lib/theme';

const ACTION_ICON = {
  task_completed: CheckCircle2,
  task_created: PlusCircle,
  goal_created: Target,
  goal_completed: Sparkles,
};

export default function ActivityPage() {
  const { user } = useAuth();
  const isPink = user?.username === 'himshri';
  const { activities, streaks } = useAppData();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <Activity className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
          Activity &amp; Streaks
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Live timeline of task completions, schedule updates, and shared milestones
        </p>
      </div>

      {/* Streak Cards (owner-themed) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {['dewanshu', 'himshri'].map((uname, idx) => {
          const s = streaks[uname];
          const uTheme = getOwnerTheme(uname);
          return (
            <motion.div
              key={uname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ y: -2 }}
              className={`rounded-2xl backdrop-blur-xl border p-5 flex items-center justify-between ${uTheme.sectionCard}`}
            >
              <div>
                <div className="text-xs text-slate-400">Consecutive Productive Days</div>
                <div className="font-display text-xl font-bold text-white mt-0.5">
                  {s?.displayName || (uname === 'dewanshu' ? 'Dewanshu' : 'Himshri')}
                </div>
                <div className={`text-[11px] mt-1 ${uTheme.accentText}`}>
                  {s?.totalCompletedDays || 0} total active days logged
                </div>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border ${uTheme.streakBox}`}>
                <Flame className="w-5 h-5 text-amber-300" />
                <span className="font-mono text-2xl font-bold text-white">
                  {s?.streak || 0}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="glass-card p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm text-slate-200">Recent Timeline</h3>
        {activities.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No activity recorded yet. Complete or add a task to see live updates!
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map((act, idx) => {
              const Icon = ACTION_ICON[act.action] || Activity;
              const aTheme = getOwnerTheme(act.actorId?.username);
              const timeStr = new Date(act.createdAt).toLocaleTimeString('en-IN', {
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <motion.div
                  key={act._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${aTheme.highlightCard}`}
                >
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${aTheme.avatarBox}`}>
                    <Icon className={`w-4 h-4 ${aTheme.accentText}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-slate-100">{act.summary}</p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                      <span className={aTheme.accentText}>
                        {act.actorId?.avatar} {act.actorId?.displayName}
                      </span>
                      <span>·</span>
                      <span>{act.date}</span>
                      <span>·</span>
                      <span className="font-mono">{timeStr} IST</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
