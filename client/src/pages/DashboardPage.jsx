import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSyncedTime } from '../context/TimeContext';
import { useAppData } from '../context/AppDataContext';
import { getOwnerTheme } from '../lib/theme';
import LiveDailyTimer from '../components/LiveDailyTimer';
import TaskCard from '../components/TaskCard';

const sectionVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 280,
      damping: 26,
      delay: i * 0.08,
    },
  }),
};

function PartnerScheduleColumn({
  person,
  isMe,
  tasks,
  todayStr,
  nowHHMM,
  streak,
  index,
  onAddTask,
  onToggleComplete,
  onEdit,
  onReschedule,
  onDelete,
}) {
  const theme = getOwnerTheme(person?.username);

  const stats = useMemo(() => {
    const todayTasks = tasks.filter((t) => t.date === todayStr);
    const completed = todayTasks.filter((t) => t.completed);
    const pending = todayTasks.filter((t) => !t.completed);
    const upcoming = pending.filter((t) => t.endTime >= nowHHMM);
    const overdue = tasks.filter(
      (t) => !t.completed && (t.date < todayStr || (t.date === todayStr && t.endTime < nowHHMM))
    );
    const pct = todayTasks.length ? Math.round((completed.length / todayTasks.length) * 100) : 0;

    return { todayTasks, completed, pending, upcoming, overdue, pct };
  }, [tasks, todayStr, nowHHMM]);

  if (!person) return null;

  return (
    <motion.section
      custom={index}
      variants={sectionVariants}
      initial="hidden"
      animate="visible"
      className={`rounded-2xl backdrop-blur-xl p-5 flex flex-col gap-3.5 border transition-all ${theme.sectionCard}`}
    >
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <motion.div
            whileHover={{ scale: 1.08, rotate: 4 }}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shadow-md shrink-0 ${theme.avatarBox}`}
          >
            {person.avatar || person.displayName[0]}
          </motion.div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-display font-bold text-base text-white">
                {person.displayName}
              </h3>
              {isMe && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold ${theme.youBadge}`}>
                  You
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${
                  person.isOnline
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-white/5 text-slate-400 border-white/10'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    person.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                  }`}
                />
                {person.isOnline
                  ? 'Online'
                  : person.lastSeen
                  ? `Offline · ${new Date(person.lastSeen).toLocaleTimeString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}`
                  : 'Offline'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {person.bio || 'Focused on today'}
            </p>
          </div>
        </div>

        {isMe && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onAddTask}
            className="btn-primary text-xs px-3 py-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </motion.button>
        )}
      </div>

      {/* Sleek Inline Stats + Progress Strip */}
      <div className={`rounded-xl border px-3.5 py-2.5 space-y-2 ${theme.statsBox}`}>
        <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-medium">
              {stats.completed.length} Done
            </span>
            <span className={`px-2 py-0.5 rounded-md font-medium ${theme.categoryTag}`}>
              {stats.pending.length} Pending
            </span>
            <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 font-medium">
              {stats.upcoming.length} Upcoming
            </span>
            {stats.overdue.length > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 font-medium">
                {stats.overdue.length} Overdue
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
              <Flame className="w-3.5 h-3.5" />
              {streak}d
            </span>
            <span className="font-mono font-bold text-white">{stats.pct}%</span>
          </div>
        </div>

        <div className={`h-2 rounded-full overflow-hidden ${theme.progressTrack}`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.pct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            className={`h-full rounded-full ${theme.progressFill}`}
          />
        </div>
      </div>

      {/* Overdue List */}
      {stats.overdue.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Overdue ({stats.overdue.length})</span>
          </div>
          <div className="space-y-1.5">
            {stats.overdue.slice(0, 3).map((t) => (
              <TaskCard
                key={t._id}
                task={t}
                variant="list"
                isOwner={isMe}
                isOverdue
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onReschedule={onReschedule}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* Today's Pending List */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Clock className={`w-3.5 h-3.5 ${theme.accentText}`} />
            Today&apos;s Schedule ({stats.pending.length})
          </span>
        </div>
        {stats.pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-black/20 py-4 px-3 text-center text-xs text-slate-500">
            {stats.todayTasks.length === 0
              ? 'No tasks scheduled for today yet.'
              : 'All tasks for today are completed! 🎉'}
          </div>
        ) : (
          <div className="space-y-1.5">
            {stats.pending.map((t) => (
              <TaskCard
                key={t._id}
                task={t}
                variant="list"
                isOwner={isMe}
                isOverdue={t.endTime < nowHHMM}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onReschedule={onReschedule}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Completed List */}
      {stats.completed.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300/90">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed ({stats.completed.length})</span>
          </div>
          <div className="space-y-1.5">
            {stats.completed.map((t) => (
              <TaskCard
                key={t._id}
                task={t}
                variant="list"
                isOwner={isMe}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onReschedule={onReschedule}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
}

export default function DashboardPage({ onOpenNewTask, onEditTask, onRescheduleTask }) {
  const { user, dewanshu, himshri } = useAuth();
  const { dateStr, hhmm } = useSyncedTime();
  const {
    tasks,
    highlights,
    streaks,
    updateTask,
    deleteTask,
    createHighlight,
    deleteHighlight,
    pushToast,
  } = useAppData();

  const [highlightText, setHighlightText] = useState('');
  const [highlightEmoji, setHighlightEmoji] = useState('✨');
  const isPink = user?.username === 'himshri';

  const dewanshuTasks = useMemo(
    () => tasks.filter((t) => t.ownerId?.username === 'dewanshu'),
    [tasks]
  );
  const himshriTasks = useMemo(
    () => tasks.filter((t) => t.ownerId?.username === 'himshri'),
    [tasks]
  );

  const todayHighlights = useMemo(
    () => highlights.filter((h) => h.date === dateStr),
    [highlights, dateStr]
  );

  const handleToggleComplete = async (task) => {
    try {
      await updateTask(task._id, { completed: !task.completed });
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleAddHighlight = async (e) => {
    e.preventDefault();
    if (!highlightText.trim()) return;
    try {
      await createHighlight({
        text: highlightText.trim(),
        emoji: highlightEmoji,
        date: dateStr,
      });
      setHighlightText('');
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Synchronized Timer */}
      <LiveDailyTimer />

      {/* Daily Highlights Strip */}
      <motion.div
        custom={1}
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="glass-card p-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
                isPink
                  ? 'bg-pink-500/20 border-pink-400/35'
                  : 'bg-emerald-500/20 border-emerald-400/35'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white">Daily Highlights</h3>
              <p className="text-[11px] text-slate-400">
                Share a positive moment or small win from today
              </p>
            </div>
          </div>

          <form onSubmit={handleAddHighlight} className="flex items-center gap-2 flex-1 max-w-xl">
            <select
              value={highlightEmoji}
              onChange={(e) => setHighlightEmoji(e.target.value)}
              className="bg-black/45 border border-white/15 rounded-xl px-2 py-1.5 text-sm text-white"
            >
              {['✨', '❤️', '🎉', '🌸', '🌙', '☕', '🏆'].map((em) => (
                <option key={em} value={em} className="bg-[#0e0f13]">
                  {em}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={highlightText}
              onChange={(e) => setHighlightText(e.target.value)}
              placeholder="Share a win or sweet moment from today..."
              className="input-dark py-1.5"
            />
            <button type="submit" className="btn-primary py-1.5 px-3.5 shrink-0 text-xs">
              Share
            </button>
          </form>
        </div>

        {todayHighlights.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-3">
            {todayHighlights.map((h) => {
              const isMine = user && h.ownerId?._id === user._id;
              const hTheme = getOwnerTheme(h.ownerId?.username);
              return (
                <motion.div
                  key={h._id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${hTheme.highlightCard}`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="text-base leading-none mt-0.5">{h.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-slate-100 break-words">{h.text}</p>
                      <span className={`text-[10px] font-medium ${hTheme.accentText}`}>
                        — {h.ownerId?.displayName}
                      </span>
                    </div>
                  </div>
                  {isMine && (
                    <button
                      onClick={() => deleteHighlight(h._id)}
                      className="text-slate-500 hover:text-rose-300 p-1 shrink-0"
                      title="Remove highlight"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Side-by-Side Couple Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <PartnerScheduleColumn
          index={2}
          person={dewanshu}
          isMe={user?.username === 'dewanshu'}
          tasks={dewanshuTasks}
          todayStr={dateStr}
          nowHHMM={hhmm}
          streak={streaks.dewanshu?.streak || 0}
          onAddTask={() => onOpenNewTask(dateStr)}
          onToggleComplete={handleToggleComplete}
          onEdit={onEditTask}
          onReschedule={onRescheduleTask}
          onDelete={handleDeleteTask}
        />

        <PartnerScheduleColumn
          index={3}
          person={himshri}
          isMe={user?.username === 'himshri'}
          tasks={himshriTasks}
          todayStr={dateStr}
          nowHHMM={hhmm}
          streak={streaks.himshri?.streak || 0}
          onAddTask={() => onOpenNewTask(dateStr)}
          onToggleComplete={handleToggleComplete}
          onEdit={onEditTask}
          onReschedule={onRescheduleTask}
          onDelete={handleDeleteTask}
        />
      </div>
    </div>
  );
}
