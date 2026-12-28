import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Flame,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { getOwnerTheme } from '../lib/theme';
import { formatShortDate } from '../lib/time';

function UserReportCard({ report }) {
  if (!report) return null;
  const { user, summary, dailyHistory, categoryBreakdown, priorityBreakdown } = report;
  const theme = getOwnerTheme(user.username);
  const deltaPositive = summary.improvementDelta >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl backdrop-blur-xl border p-5 sm:p-6 space-y-5 ${theme.sectionCard}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-xl border flex items-center justify-center text-xl ${theme.avatarBox}`}>
            {user.avatar}
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white">
              {user.displayName}&apos;s Progress Report
            </h3>
            <p className="text-xs text-slate-400">
              {summary.totalCompleted} of {summary.totalTasks} tasks completed all-time
            </p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            deltaPositive
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
          }`}
        >
          {deltaPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span>
            {deltaPositive ? `+${summary.improvementDelta}%` : `${summary.improvementDelta}%`} vs last week
          </span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`rounded-xl border p-3 ${theme.statsBox}`}>
          <div className="text-[11px] text-slate-400">Overall Rate</div>
          <div className={`font-mono text-2xl font-bold mt-0.5 ${theme.accentText}`}>
            {summary.overallRate}%
          </div>
        </div>
        <div className={`rounded-xl border p-3 ${theme.statsBox}`}>
          <div className="text-[11px] text-slate-400">This Week</div>
          <div className="font-mono text-2xl font-bold text-white mt-0.5">
            {summary.thisWeekRate}%
          </div>
        </div>
        <div className={`rounded-xl border p-3 ${theme.statsBox}`}>
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-300" />
            Best Streak
          </div>
          <div className="font-mono text-2xl font-bold text-amber-300 mt-0.5">
            {summary.longestStreak}d
          </div>
        </div>
        <div className={`rounded-xl border p-3 ${theme.statsBox}`}>
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Award className="w-3 h-3 text-sky-300" />
            Best Day
          </div>
          <div className="text-xs font-bold text-white mt-1.5 truncate">
            {summary.bestDay
              ? `${summary.bestDay.completed} done (${formatShortDate(summary.bestDay.date)})`
              : 'No data yet'}
          </div>
        </div>
      </div>

      {/* 14-Day Animated Bar Chart */}
      <div className={`rounded-xl border p-4 space-y-3 ${theme.statsBox}`}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">Last 14 Days Completion Trend</span>
          <span className="text-[11px] text-slate-400">Daily % completed</span>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="h-36 min-w-[360px] flex items-end gap-1 sm:gap-1.5 pt-4">
            {dailyHistory.map((d, idx) => {
              const barHeight = d.total === 0 ? 4 : Math.max(10, d.rate);
              return (
                <div
                  key={d.date}
                  className="flex-1 flex flex-col items-center gap-1.5 group relative h-full justify-end"
                >
                  {/* Hover Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 rounded-md bg-black/90 border border-white/15 text-[10px] text-white z-10">
                    {d.date.slice(5)}: {d.completed}/{d.total} ({d.rate}%)
                  </div>

                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${barHeight}%` }}
                    transition={{ delay: idx * 0.03, type: 'spring', stiffness: 160, damping: 20 }}
                    className={`w-full rounded-t-md transition-opacity ${
                      d.total === 0
                        ? 'bg-white/10'
                        : `${theme.progressFill} opacity-90 group-hover:opacity-100`
                    }`}
                  />
                  <span className="text-[9px] font-mono text-slate-500">
                    {d.date.slice(8, 10)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category & Priority Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className={`rounded-xl border p-4 space-y-2.5 ${theme.statsBox}`}>
          <h4 className="text-xs font-semibold text-slate-200">By Category</h4>
          {categoryBreakdown.length === 0 ? (
            <p className="text-[11px] text-slate-500">No tasks logged yet.</p>
          ) : (
            <div className="space-y-2">
              {categoryBreakdown.slice(0, 5).map((c) => (
                <div key={c.category} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">{c.category}</span>
                    <span className="font-mono text-slate-400">
                      {c.completed}/{c.total} ({c.rate}%)
                    </span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${theme.progressTrack}`}>
                    <div
                      style={{ width: `${c.rate}%` }}
                      className={`h-full rounded-full ${theme.progressFill}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`rounded-xl border p-4 space-y-2.5 ${theme.statsBox}`}>
          <h4 className="text-xs font-semibold text-slate-200">By Priority</h4>
          <div className="space-y-2">
            {['High', 'Medium', 'Low'].map((p) => {
              const info = priorityBreakdown[p] || { total: 0, completed: 0 };
              const rate = info.total > 0 ? Math.round((info.completed / info.total) * 100) : 0;
              return (
                <div key={p} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-slate-400" />
                      {p} Priority
                    </span>
                    <span className="font-mono text-slate-400">
                      {info.completed}/{info.total} ({rate}%)
                    </span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${theme.progressTrack}`}>
                    <div
                      style={{ width: `${rate}%` }}
                      className={`h-full rounded-full ${theme.progressFill}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function PersonalReportPage() {
  const { user } = useAuth();
  const { analytics } = useAppData();
  const [viewMode, setViewMode] = useState('both'); // 'both' | 'dewanshu' | 'himshri'
  const isPink = user?.username === 'himshri';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
            Personal Report &amp; Improvement
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Daily stored history, completion trends, and week-over-week growth analysis
          </p>
        </div>

        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 self-start">
          {[
            { id: 'both', label: 'Both' },
            { id: 'dewanshu', label: 'Dewanshu' },
            { id: 'himshri', label: 'Himshri' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                viewMode === tab.id
                  ? isPink
                    ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${viewMode === 'both' ? 'xl:grid-cols-2' : ''} gap-6`}>
        {(viewMode === 'both' || viewMode === 'dewanshu') && (
          <UserReportCard report={analytics.dewanshu} />
        )}
        {(viewMode === 'both' || viewMode === 'himshri') && (
          <UserReportCard report={analytics.himshri} />
        )}
      </div>
    </div>
  );
}
