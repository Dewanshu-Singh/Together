import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Heart, Plus, Target, Trash2 } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../lib/time';

export default function SharedGoalsPage() {
  const { user } = useAuth();
  const isPink = user?.username === 'himshri';
  const { goals, createGoal, updateGoal, deleteGoal, pushToast } = useAppData();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Together');
  const [targetDate, setTargetDate] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await createGoal({ title: title.trim(), description, category, targetDate, progress: 0 });
      setTitle('');
      setDescription('');
      setTargetDate('');
      setShowForm(false);
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleProgressChange = async (goal, nextProgress) => {
    try {
      await updateGoal(goal._id, { progress: Number(nextProgress) });
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  const handleToggleComplete = async (goal) => {
    try {
      await updateGoal(goal._id, {
        completed: !goal.completed,
        progress: !goal.completed ? 100 : Math.min(goal.progress, 90),
      });
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Target className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
            Shared Goals
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Milestones, dreams, and targets Dewanshu &amp; Himshri are building together
          </p>
        </div>

        <button onClick={() => setShowForm((v) => !v)} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close' : 'New Shared Goal'}</span>
        </button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleCreate}
          className="glass-card p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Goal Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Plan our Goa trip, Save for home, 30-day fitness..."
                className="input-dark"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-dark"
                >
                  {['Together', 'Travel', 'Finance', 'Health', 'Career', 'Home'].map((c) => (
                    <option key={c} value={c} className="bg-[#0e0f13]">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="input-dark"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does achieving this together look like?"
              className="input-dark resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Creating...' : 'Create Goal'}
            </button>
          </div>
        </motion.form>
      )}

      {goals.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-2">
          <Heart className={`w-8 h-8 mx-auto ${isPink ? 'text-pink-400/70' : 'text-emerald-400/70'}`} />
          <p className="text-sm text-slate-300 font-medium">No shared goals yet</p>
          <p className="text-xs text-slate-500">Create your first goal together to start tracking progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {goals.map((g, idx) => (
            <motion.div
              key={g._id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, type: 'spring', stiffness: 280, damping: 24 }}
              whileHover={{ y: -3 }}
              className={`glass-card p-5 space-y-4 border ${
                g.completed ? 'border-emerald-500/40' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border ${
                        isPink
                          ? 'bg-pink-500/15 text-pink-200 border-pink-400/25'
                          : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25'
                      }`}
                    >
                      {g.category}
                    </span>
                    {g.targetDate && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar className={`w-3 h-3 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
                        {formatShortDate(g.targetDate)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mt-2">{g.title}</h3>
                  {g.description && (
                    <p className="text-xs text-slate-400 mt-1">{g.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleComplete(g)}
                    className={`p-2 rounded-xl border transition ${
                      g.completed
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                    title={g.completed ? 'Completed' : 'Mark complete'}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteGoal(g._id)}
                    className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-rose-300"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Started by {g.createdBy?.avatar} {g.createdBy?.displayName}
                  </span>
                  <span className={`font-mono font-bold ${isPink ? 'text-pink-300' : 'text-emerald-300'}`}>
                    {g.progress}%
                  </span>
                </div>

                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                  <div
                    style={{ width: `${g.progress}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isPink
                        ? 'bg-gradient-to-r from-pink-500 to-rose-400'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    }`}
                  />
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={g.progress}
                  onChange={(e) => handleProgressChange(g, e.target.value)}
                  className={`w-full cursor-pointer h-1.5 ${isPink ? 'accent-pink-500' : 'accent-emerald-500'}`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
