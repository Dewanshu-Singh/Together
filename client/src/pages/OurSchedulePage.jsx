import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock, Plus, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSyncedTime } from '../context/TimeContext';
import { useAppData } from '../context/AppDataContext';
import { formatShortDate, shiftDateStr } from '../lib/time';
import { getOwnerTheme } from '../lib/theme';
import TaskCard from '../components/TaskCard';

export default function OurSchedulePage({ onOpenNewTask, onEditTask, onRescheduleTask }) {
  const { user, dewanshu, himshri } = useAuth();
  const { dateStr, hhmm } = useSyncedTime();
  const { tasks, updateTask, deleteTask, pushToast } = useAppData();

  const [selectedDate, setSelectedDate] = useState(dateStr);
  const [priorityFilter, setPriorityFilter] = useState('All');
  const isPink = user?.username === 'himshri';

  const dayTasks = useMemo(() => {
    return tasks
      .filter((t) => t.date === selectedDate)
      .filter((t) => (priorityFilter === 'All' ? true : t.priority === priorityFilter))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [tasks, selectedDate, priorityFilter]);

  const dewanshuTasks = dayTasks.filter((t) => t.ownerId?.username === 'dewanshu');
  const himshriTasks = dayTasks.filter((t) => t.ownerId?.username === 'himshri');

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
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Users className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
            Our Schedule
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare Dewanshu &amp; Himshri&apos;s schedules side by side for any date
          </p>
        </div>

        <button onClick={() => onOpenNewTask(selectedDate)} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>Add to My Schedule</span>
        </button>
      </div>

      {/* Date & Filter Bar */}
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

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">{formatShortDate(selectedDate)}</span>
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
        </div>
      </motion.div>

      {/* Side-by-side with owner-specific themes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {[
          { person: dewanshu, list: dewanshuTasks },
          { person: himshri, list: himshriTasks },
        ].map(({ person, list }, idx) => {
          if (!person) return null;
          const isMe = user?._id === person._id;
          const completedCount = list.filter((t) => t.completed).length;
          const pTheme = getOwnerTheme(person.username);

          return (
            <motion.div
              key={person._id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, type: 'spring', stiffness: 280, damping: 26 }}
              className={`rounded-2xl backdrop-blur-xl border p-5 space-y-4 ${pTheme.sectionCard}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className={`w-9 h-9 rounded-xl border flex items-center justify-center text-base ${pTheme.avatarBox}`}>
                    {person.avatar}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-white text-base">
                      {person.displayName}&apos;s Day
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {completedCount} of {list.length} completed
                    </p>
                  </div>
                </div>
                {!isMe && (
                  <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-slate-400 border border-white/10">
                    <Lock className="w-3 h-3" />
                    Read-only
                  </span>
                )}
              </div>

              {list.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-slate-500">
                  Nothing scheduled for {formatShortDate(selectedDate)}.
                </div>
              ) : (
                <div className="space-y-2">
                  {list.map((t) => (
                    <TaskCard
                      key={t._id}
                      task={t}
                      variant="list"
                      isOwner={isMe}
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
          );
        })}
      </div>
    </div>
  );
}
