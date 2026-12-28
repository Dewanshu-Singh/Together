import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarClock, X } from 'lucide-react';
import { shiftDateStr } from '../lib/time';
import { useSyncedTime } from '../context/TimeContext';

export default function RescheduleModal({ task, onClose, onReschedule }) {
  const { dateStr } = useSyncedTime();
  const [date, setDate] = useState(task?.date || dateStr);
  const [startTime, setStartTime] = useState(task?.startTime || '09:00');
  const [endTime, setEndTime] = useState(task?.endTime || '10:00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setDate(task.date);
      setStartTime(task.startTime);
      setEndTime(task.endTime);
    }
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onReschedule(task._id, { date, startTime, endTime });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {task && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-md glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-slate-300" />
                <h3 className="font-display font-bold text-white">Reschedule Task</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 mb-4 truncate">
              Moving: <span className="font-medium text-white">{task.title}</span>
            </p>

            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setDate(dateStr)}
                className="btn-ghost text-xs py-1.5 flex-1"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setDate(shiftDateStr(dateStr, 1))}
                className="btn-ghost text-xs py-1.5 flex-1"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => setDate(shiftDateStr(dateStr, 7))}
                className="btn-ghost text-xs py-1.5 flex-1"
              >
                Next Week
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">New Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input-dark"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Start</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="input-dark"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">End</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="input-dark"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Moving...' : 'Confirm'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
