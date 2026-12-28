import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSyncedTime } from '../context/TimeContext';
import { useAppData } from '../context/AppDataContext';
import {
  formatShortDate,
  formatTime12,
  getMonthGrid,
  getWeekDates,
  shiftDateStr,
} from '../lib/time';
import { getOwnerTheme } from '../lib/theme';
import TaskCard from '../components/TaskCard';

const PRIORITY_DOT = {
  High: 'bg-rose-400',
  Medium: 'bg-amber-400',
  Low: 'bg-sky-400',
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarPage({ onOpenNewTask, onEditTask, onRescheduleTask }) {
  const { user } = useAuth();
  const { dateStr, hhmm } = useSyncedTime();
  const { tasks, updateTask, deleteTask, pushToast } = useAppData();

  const [view, setView] = useState('monthly'); // 'daily' | 'weekly' | 'monthly'
  const [cursorDate, setCursorDate] = useState(dateStr);
  const [ownerFilter, setOwnerFilter] = useState('all'); // 'all' | 'dewanshu' | 'himshri'

  const isPink = user?.username === 'himshri';

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) =>
      ownerFilter === 'all' ? true : t.ownerId?.username === ownerFilter
    );
  }, [tasks, ownerFilter]);

  const tasksByDate = useMemo(() => {
    const map = {};
    for (const t of filteredTasks) {
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    }
    return map;
  }, [filteredTasks]);

  const year = parseInt(cursorDate.slice(0, 4), 10);
  const monthIndex = parseInt(cursorDate.slice(5, 7), 10) - 1;
  const monthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthIndex, 1)));

  const navigate = (dir) => {
    if (view === 'daily') {
      setCursorDate((d) => shiftDateStr(d, dir));
    } else if (view === 'weekly') {
      setCursorDate((d) => shiftDateStr(d, dir * 7));
    } else {
      const next = new Date(Date.UTC(year, monthIndex + dir, 1));
      const y = next.getUTCFullYear();
      const m = String(next.getUTCMonth() + 1).padStart(2, '0');
      setCursorDate(`${y}-${m}-01`);
    }
  };

  const handleToggle = async (task) => {
    try {
      await updateTask(task._id, { completed: !task.completed });
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const weekDates = useMemo(() => getWeekDates(cursorDate), [cursorDate]);
  const monthCells = useMemo(() => getMonthGrid(year, monthIndex), [year, monthIndex]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <CalendarIcon className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
            Shared Calendar
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Explore daily, weekly, and monthly schedules for both of you
          </p>
        </div>

        <button onClick={() => onOpenNewTask(cursorDate)} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Quick Add ({formatShortDate(cursorDate)})</span>
        </button>
      </div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-display font-semibold text-xs sm:text-sm text-white min-w-[120px] sm:min-w-[140px] text-center">
            {view === 'monthly'
              ? monthName
              : view === 'weekly'
              ? `${formatShortDate(weekDates[0])} – ${formatShortDate(weekDates[6])}`
              : formatShortDate(cursorDate)}
          </span>
          <button onClick={() => navigate(1)} className="btn-ghost p-2">
            <ChevronRight className="w-4 h-4" />
          </button>
          <button onClick={() => setCursorDate(dateStr)} className="btn-ghost text-xs py-1.5">
            Today
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            {['daily', 'weekly', 'monthly'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition ${
                  view === v
                    ? isPink
                      ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white'
                      : 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="input-dark py-1.5 w-auto text-xs"
          >
            <option value="all" className="bg-[#0e0f13]">Both Schedules</option>
            <option value="dewanshu" className="bg-[#0e0f13]">Dewanshu Only</option>
            <option value="himshri" className="bg-[#0e0f13]">Himshri Only</option>
          </select>
        </div>
      </motion.div>

      {/* Views */}
      {view === 'daily' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-white">
              {formatShortDate(cursorDate)} ({(tasksByDate[cursorDate] || []).length} tasks)
            </h3>
            <button onClick={() => onOpenNewTask(cursorDate)} className="btn-ghost text-xs">
              <Plus className="w-3.5 h-3.5" />
              Add for this day
            </button>
          </div>
          {(tasksByDate[cursorDate] || []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-xs text-slate-500">
              No tasks on this day.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(tasksByDate[cursorDate] || []).map((t) => (
                <TaskCard
                  key={t._id}
                  task={t}
                  isOwner={user?._id === t.ownerId?._id}
                  showOwnerBadge
                  isOverdue={!t.completed && (t.date < dateStr || (t.date === dateStr && t.endTime < hhmm))}
                  onToggleComplete={handleToggle}
                  onEdit={onEditTask}
                  onReschedule={onRescheduleTask}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}

      {view === 'weekly' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3"
        >
          {weekDates.map((d, idx) => {
            const list = tasksByDate[d] || [];
            const isToday = d === dateStr;
            return (
              <div
                key={d}
                className={`glass-card p-3 flex flex-col gap-2 min-h-[220px] ${
                  isToday ? (isPink ? 'border-pink-400/55' : 'border-emerald-400/55') : ''
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div>
                    <div className="text-[11px] text-slate-400">{WEEKDAYS[idx]}</div>
                    <div
                      className={`text-sm font-bold ${
                        isToday ? (isPink ? 'text-pink-300' : 'text-emerald-300') : 'text-white'
                      }`}
                    >
                      {d.slice(8, 10)}
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenNewTask(d)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                    title="Quick add task"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5 flex-1">
                  {list.map((t) => {
                    const tTheme = getOwnerTheme(t.ownerId?.username);
                    return (
                      <button
                        key={t._id}
                        onClick={() => {
                          setCursorDate(d);
                          setView('daily');
                        }}
                        className={`w-full text-left p-2 rounded-lg text-[11px] transition ${
                          t.completed
                            ? 'bg-white/[0.02] border border-white/5 text-slate-500 line-through'
                            : tTheme.calendarPill
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              PRIORITY_DOT[t.priority] || 'bg-emerald-400'
                            }`}
                          />
                          <span className="truncate font-medium">{t.title}</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] opacity-75 mt-1">
                          <span>{formatTime12(t.startTime)}</span>
                          <span>{t.ownerId?.avatar}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {view === 'monthly' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-4 overflow-x-auto"
        >
          <div className="min-w-[640px]">
            <div className="grid grid-cols-7 gap-2 mb-2">
              {WEEKDAYS.map((w) => (
                <div key={w} className="text-center text-xs font-semibold text-slate-400 py-1">
                  {w}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {monthCells.map((cell) => {
                const list = tasksByDate[cell.dateStr] || [];
                const isToday = cell.dateStr === dateStr;
                const isSelected = cell.dateStr === cursorDate;

                return (
                  <div
                    key={cell.dateStr}
                    onClick={() => setCursorDate(cell.dateStr)}
                    className={`min-h-[104px] rounded-xl p-2 border cursor-pointer transition-all flex flex-col gap-1 ${
                      !cell.inCurrentMonth
                        ? 'bg-white/[0.01] border-white/5 opacity-45'
                        : isToday
                        ? isPink
                          ? 'bg-pink-500/15 border-pink-400/55'
                          : 'bg-emerald-500/15 border-emerald-400/55'
                        : isSelected
                        ? 'bg-white/[0.07] border-white/30'
                        : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold ${
                          isToday ? (isPink ? 'text-pink-300' : 'text-emerald-300') : 'text-slate-200'
                        }`}
                      >
                        {cell.dayNum}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenNewTask(cell.dateStr);
                        }}
                        className="p-0.5 rounded text-slate-500 hover:text-white hover:bg-white/10"
                        title={`Add task on ${cell.dateStr}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-1 overflow-hidden">
                      {list.slice(0, 3).map((t) => {
                        const tTheme = getOwnerTheme(t.ownerId?.username);
                        return (
                          <div
                            key={t._id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCursorDate(cell.dateStr);
                              setView('daily');
                            }}
                            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] truncate ${
                              t.completed
                                ? 'bg-white/5 text-slate-500 line-through'
                                : tTheme.calendarPill
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                PRIORITY_DOT[t.priority] || 'bg-emerald-400'
                              }`}
                            />
                            <span className="truncate">{t.title}</span>
                            <span className="ml-auto shrink-0">{t.ownerId?.avatar}</span>
                          </div>
                        );
                      })}
                      {list.length > 3 && (
                        <div className={`text-[10px] font-medium pl-1 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`}>
                          +{list.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
