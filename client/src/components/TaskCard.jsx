import { motion } from 'framer-motion';
import {
  CalendarClock,
  Check,
  Clock,
  Edit3,
  Lock,
  Trash2,
} from 'lucide-react';
import { formatTime12 } from '../lib/time';
import { getOwnerTheme } from '../lib/theme';

const PRIORITY_STYLES = {
  High: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
  Low: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
};

const PRIORITY_DOT = {
  High: 'bg-rose-400',
  Medium: 'bg-amber-400',
  Low: 'bg-sky-400',
};

export default function TaskCard({
  task,
  isOwner,
  isOverdue = false,
  onToggleComplete,
  onEdit,
  onReschedule,
  onDelete,
  showOwnerBadge = false,
  variant = 'card', // 'card' | 'list'
}) {
  const owner = task.ownerId;
  const ownerTheme = getOwnerTheme(owner?.username);

  if (variant === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 8 }}
        whileHover={{ x: 2 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
          task.completed
            ? ownerTheme.taskRowCompleted
            : isOverdue
            ? 'bg-rose-950/30 border-rose-500/35 hover:border-rose-400/60'
            : ownerTheme.taskRow
        }`}
      >
        <motion.button
          whileTap={isOwner ? { scale: 0.85 } : undefined}
          type="button"
          disabled={!isOwner}
          onClick={() => isOwner && onToggleComplete(task)}
          title={isOwner ? (task.completed ? 'Mark as pending' : 'Mark as completed') : 'Read-only'}
          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-all ${
            task.completed
              ? ownerTheme.checkboxChecked
              : isOwner
              ? ownerTheme.checkboxIdle
              : 'border-white/15 bg-white/[0.02] cursor-not-allowed opacity-60'
          }`}
        >
          {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
        </motion.button>

        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            PRIORITY_DOT[task.priority] || PRIORITY_DOT.Medium
          }`}
          title={`${task.priority} priority`}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs sm:text-sm font-medium truncate ${
                task.completed ? 'line-through text-slate-500' : 'text-slate-100'
              }`}
            >
              {task.title}
            </span>
            {isOverdue && !task.completed && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold shrink-0">
                Overdue
              </span>
            )}
          </div>
          {task.description && (
            <p className="text-[11px] text-slate-400 truncate">{task.description}</p>
          )}
          <div className="flex sm:hidden items-center gap-2 mt-1 text-[10px]">
            <span className="font-mono text-slate-300">{formatTime12(task.startTime)}</span>
            <span className={`px-1.5 py-0.5 rounded border font-medium ${ownerTheme.categoryTag}`}>
              {task.category}
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0 text-[11px]">
          <span className="font-mono text-slate-300">{formatTime12(task.startTime)}</span>
          <span className={`px-2 py-0.5 rounded-md border font-medium ${ownerTheme.categoryTag}`}>
            {task.category}
          </span>
        </div>

        {isOwner ? (
          <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              title="Edit"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onReschedule(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              title="Reschedule"
            >
              <CalendarClock className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task._id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" title="View only" />
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className={`group relative rounded-xl p-3.5 border transition-colors ${
        task.completed
          ? ownerTheme.taskRowCompleted
          : isOverdue
          ? 'bg-rose-950/25 border-rose-500/35 hover:border-rose-400/60'
          : ownerTheme.taskRow
      }`}
    >
      <div className="flex items-start gap-3">
        <motion.button
          whileTap={isOwner ? { scale: 0.85 } : undefined}
          type="button"
          disabled={!isOwner}
          onClick={() => isOwner && onToggleComplete(task)}
          title={isOwner ? (task.completed ? 'Mark as pending' : 'Mark as completed') : 'Read-only'}
          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-all ${
            task.completed
              ? ownerTheme.checkboxChecked
              : isOwner
              ? ownerTheme.checkboxIdle
              : 'border-white/15 bg-white/[0.02] cursor-not-allowed opacity-60'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </motion.button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              className={`text-sm font-medium leading-snug ${
                task.completed ? 'line-through text-slate-500' : 'text-slate-100'
              }`}
            >
              {task.title}
            </h4>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                  PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
                }`}
              >
                {task.priority}
              </span>
            </div>
          </div>

          {task.description && (
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{task.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 text-slate-300 font-mono">
              <Clock className={`w-3 h-3 ${ownerTheme.accentText}`} />
              {formatTime12(task.startTime)} – {formatTime12(task.endTime)}
            </span>

            <span className={`px-2 py-0.5 rounded-md border ${ownerTheme.categoryTag}`}>
              {task.category}
            </span>

            {isOverdue && !task.completed && (
              <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium">
                Overdue
              </span>
            )}

            {showOwnerBadge && owner && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${ownerTheme.youBadge}`}>
                <span>{owner.avatar}</span>
                <span>{owner.displayName}</span>
              </span>
            )}

            {!isOwner && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 ml-auto">
                <Lock className="w-3 h-3" />
                View only
              </span>
            )}
          </div>

          {task.notes && (
            <p className="mt-2 text-[11px] text-slate-200 bg-black/30 border border-white/10 rounded-lg px-2.5 py-1.5">
              {task.notes}
            </p>
          )}
        </div>
      </div>

      {isOwner && (
        <div className="flex items-center justify-end gap-1 mt-2 pt-2 border-t border-white/5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/10 inline-flex items-center gap-1"
            title="Edit task"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="text-[11px]">Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onReschedule(task)}
            className="p-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/10 inline-flex items-center gap-1"
            title="Reschedule task"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span className="text-[11px]">Reschedule</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(task._id)}
            className="p-1.5 rounded-lg text-xs text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 inline-flex items-center gap-1"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="text-[11px]">Delete</span>
          </button>
        </div>
      )}
    </motion.div>
  );
}
