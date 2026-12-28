import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Lock, NotebookPen, Pin, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSyncedTime } from '../context/TimeContext';
import { useAppData } from '../context/AppDataContext';
import { formatShortDate } from '../lib/time';
import { getOwnerTheme } from '../lib/theme';

const MOODS = ['Calm', 'Happy', 'Focused', 'Grateful', 'Excited', 'Tired'];

export default function DailyNotesPage() {
  const { user } = useAuth();
  const isPink = user?.username === 'himshri';
  const { dateStr } = useSyncedTime();
  const { notes, createNote, updateNote, deleteNote, pushToast } = useAppData();

  const [tab, setTab] = useState('all'); // 'all' | 'personal' | 'shared'
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('personal');
  const [mood, setMood] = useState('Calm');
  const [saving, setSaving] = useState(false);

  const visibleNotes = useMemo(() => {
    if (tab === 'personal') return notes.filter((n) => n.visibility === 'personal');
    if (tab === 'shared') return notes.filter((n) => n.visibility === 'shared');
    return notes;
  }, [notes, tab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      await createNote({
        date: dateStr,
        title: title.trim() || 'Daily Reflection',
        content: content.trim(),
        visibility,
        mood,
      });
      setTitle('');
      setContent('');
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <NotebookPen className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
          Daily Notes
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Keep personal reflections private or share sweet notes with each other
        </p>
      </div>

      {/* Note Composer */}
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="glass-card p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="input-dark sm:col-span-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="input-dark text-xs"
            >
              <option value="personal" className="bg-[#0e0f13]">🔒 Personal</option>
              <option value="shared" className="bg-[#0e0f13]">❤️ Shared</option>
            </select>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="input-dark text-xs"
            >
              {MOODS.map((m) => (
                <option key={m} value={m} className="bg-[#0e0f13]">
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your thoughts, gratitude, or a shared note for your partner..."
          className="input-dark resize-none"
          required
        />

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            {visibility === 'personal'
              ? 'Only visible to you'
              : 'Visible to both Dewanshu & Himshri'}
          </span>
          <button type="submit" disabled={saving} className="btn-primary">
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Note'}</span>
          </button>
        </div>
      </motion.form>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', label: 'All Notes' },
          { id: 'personal', label: 'Personal Only' },
          { id: 'shared', label: 'Shared Together' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition ${
              tab === t.id
                ? isPink
                  ? 'bg-pink-500/25 border-pink-400/45 text-white'
                  : 'bg-emerald-500/25 border-emerald-400/45 text-white'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      {visibleNotes.length === 0 ? (
        <div className="glass-card p-10 text-center text-xs text-slate-500">
          No notes in this view yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleNotes.map((n, idx) => {
            const isMine = user && n.ownerId?._id === user._id;
            const nTheme = getOwnerTheme(n.ownerId?.username);
            return (
              <motion.div
                key={n._id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, type: 'spring', stiffness: 300, damping: 26 }}
                whileHover={{ y: -3 }}
                className={`rounded-2xl backdrop-blur-xl border p-4 flex flex-col justify-between gap-3 ${nTheme.highlightCard}`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
                          n.visibility === 'shared'
                            ? nTheme.youBadge
                            : 'bg-white/5 text-slate-300 border-white/10'
                        }`}
                      >
                        {n.visibility === 'shared' ? (
                          <Globe className="w-2.5 h-2.5" />
                        ) : (
                          <Lock className="w-2.5 h-2.5" />
                        )}
                        {n.visibility === 'shared' ? 'Shared' : 'Personal'}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${nTheme.categoryTag}`}>
                        {n.mood}
                      </span>
                    </div>

                    {isMine && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateNote(n._id, { pinned: !n.pinned })}
                          className={`p-1 rounded-lg ${
                            n.pinned ? nTheme.accentText : 'text-slate-500 hover:text-white'
                          }`}
                          title="Pin note"
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteNote(n._id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-300"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h4 className="font-display font-bold text-sm text-white">{n.title}</h4>
                  <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {n.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] text-slate-400">
                  <span className={nTheme.accentText}>
                    {n.ownerId?.avatar} {n.ownerId?.displayName}
                  </span>
                  <span>{formatShortDate(n.date)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
