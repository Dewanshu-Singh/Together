import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSyncedTime } from '../context/TimeContext';
import { useAppData } from '../context/AppDataContext';
import { formatShortDate, shiftDateStr } from '../lib/time';
import { getOwnerTheme } from '../lib/theme';
import TaskCard from '../components/TaskCard';

export default function MySchedulePage({ onOpenNewTask, onEditTask, onRescheduleTask }) {
  const { user } = useAuth();
  const { dateStr, hhmm } = useSyncedTime();
  const { tasks, updateTask, deleteTask, pushToast } = useAppData();

  const [selectedDate, setSelectedDate] = useState(dateStr);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortAsc, setSortAsc] = useState(true);

  const myTheme = getOwnerTheme(user?.username);

  const myTasks = useMemo(() => {
    return tasks
      .filter((t) => t.ownerId?._id === user?._id && t.date === selectedDate)
      .filter((t) => (priorityFilter === 'All' ? true : t.priority === priorityFilter))
      .filter((t) => {
        if (statusFilter === 'Completed') return t.completed;
        if (statusFilter === 'Pending') return !t.completed;
        return true;
      })
      .sort((a, b) =>
        sortAsc ? a.startTime.localeCompare(b.startTime) : b.startTime.localeCompare(a.startTime)
      );
  }, [tasks, user, selectedDate, priorityFilter, statusFilter, sortAsc]);

  const pendingTasks = myTasks.filter((t) => !t.completed);
  const completedTasks = myTasks.filter((t) => t.completed);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            {user?.displayName}&apos;s Schedule
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage your personal tasks, priorities, and daily timeline
          </p>
        </div>

        <button onClick={() => onOpenNewTask(selectedDate)} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Controls Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedDate((d) => shiftDateStr(d, -1))}
            className="btn-ghost p-2"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-dark py-1.5 w-auto"
          />
          <button
            onClick={() => setSelectedDate((d) => shiftDateStr(d, 1))}
            className="btn-ghost p-2"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== dateStr && (
            <button onClick={() => setSelectedDate(dateStr)} className="btn-ghost text-xs py-1.5">
              Today
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="input-dark py-1.5 w-auto text-xs"
          >
            <option value="All" className="bg-[#0e0f13]">All Priorities</option>
            <option value="High" className="bg-[#0e0f13]">High Priority</option>
            <option value="Medium" className="bg-[#0e0f13]">Medium Priority</option>
            <option value="Low" className="bg-[#0e0f13]">Low Priority</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-dark py-1.5 w-auto text-xs"
          >
            <option value="All" className="bg-[#0e0f13]">All Status</option>
            <option value="Pending" className="bg-[#0e0f13]">Pending Only</option>
            <option value="Completed" className="bg-[#0e0f13]">Completed Only</option>
          </select>

          <button
            onClick={() => setSortAsc((v) => !v)}
            className="btn-ghost text-xs py-1.5"
            title="Sort by start time"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sortAsc ? 'Earliest First' : 'Latest First'}</span>
          </button>
        </div>
      </motion.div>

      {/* Pending & Completed Separate Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className={`rounded-2xl backdrop-blur-xl border p-5 space-y-3 ${myTheme.sectionCard}`}
        >
          <div className="flex items-center justify-between">
            <h3 className={`font-display font-semibold text-sm flex items-center gap-2 ${myTheme.accentText}`}>
              <CircleDashed className="w-4 h-4" />
              Pending Tasks ({pendingTasks.length})
            </h3>
            <span className="text-[11px] text-slate-400">{formatShortDate(selectedDate)}</span>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-slate-500">
              No pending tasks for this filter.
            </div>
          ) : (
            <div className="space-y-2">
              {pendingTasks.map((t) => (
                <TaskCard
                  key={t._id}
                  task={t}
                  isOwner
                  isOverdue={t.date < dateStr || (t.date === dateStr && t.endTime < hhmm)}
                  onToggleComplete={handleToggle}
                  onEdit={onEditTask}
                  onReschedule={onRescheduleTask}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className={`rounded-2xl backdrop-blur-xl border p-5 space-y-3 ${myTheme.sectionCard}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Completed Tasks ({completedTasks.length})
            </h3>
            <span className="text-[11px] text-slate-400">{formatShortDate(selectedDate)}</span>
          </div>

          {completedTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-slate-500">
              No completed tasks yet for this date.
            </div>
          ) : (
            <div className="space-y-2">
              {completedTasks.map((t) => (
                <TaskCard
                  key={t._id}
                  task={t}
                  isOwner
                  onToggleComplete={handleToggle}
                  onEdit={onEditTask}
                  onReschedule={onRescheduleTask}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
