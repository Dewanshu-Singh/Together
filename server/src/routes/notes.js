import express from 'express';
import { DailyNote } from '../models/DailyNote.js';
import { requireAuth } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';
import { getISTDateString } from '../utils/time.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { date, visibility } = req.query;
    const filter = {
      $or: [{ ownerId: req.user._id }, { visibility: 'shared' }],
    };

    if (date) {
      filter.date = date;
    }
    if (visibility === 'personal') {
      delete filter.$or;
      filter.ownerId = req.user._id;
      filter.visibility = 'personal';
    } else if (visibility === 'shared') {
      delete filter.$or;
      filter.visibility = 'shared';
    }

    const notes = await DailyNote.find(filter)
      .populate('ownerId', 'username displayName avatar accentColor')
      .sort({ pinned: -1, date: -1, createdAt: -1 });

    return res.json({ notes });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { date, title, content, visibility, mood, pinned } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Note content is required' });
    }

    const note = await DailyNote.create({
      ownerId: req.user._id,
      date: date || getISTDateString(),
      title: (title || 'Daily Reflection').trim(),
      content: content.trim(),
      visibility: visibility === 'shared' ? 'shared' : 'personal',
      mood: (mood || 'Calm').trim(),
      pinned: Boolean(pinned),
    });

    const populated = await note.populate('ownerId', 'username displayName avatar accentColor');
    const io = req.app.get('io');

    if (io) {
      if (note.visibility === 'shared') {
        io.emit('note:created', populated);
      } else {
        io.to(`user:${req.user._id.toString()}`).emit('note:created', populated);
      }
    }

    if (note.visibility === 'shared') {
      await logActivity({
        io,
        actorId: req.user._id,
        action: 'note_created',
        entityType: 'note',
        entityId: note._id,
        summary: `${req.user.displayName} shared a note "${note.title}"`,
        date: note.date,
      });
    }

    return res.status(201).json({ note: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create note' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const note = await DailyNote.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (note.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Permission denied: you can only edit your own notes',
      });
    }

    const prevVisibility = note.visibility;
    const { title, content, visibility, mood, pinned, date } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (visibility === 'personal' || visibility === 'shared') note.visibility = visibility;
    if (mood !== undefined) note.mood = mood;
    if (pinned !== undefined) note.pinned = Boolean(pinned);
    if (date !== undefined) note.date = date;

    await note.save();
    const populated = await note.populate('ownerId', 'username displayName avatar accentColor');

    const io = req.app.get('io');
    if (io) {
      if (note.visibility === 'shared' || prevVisibility === 'shared') {
        io.emit('note:updated', populated);
      } else {
        io.to(`user:${req.user._id.toString()}`).emit('note:updated', populated);
      }
    }

    return res.json({ note: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update note' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const note = await DailyNote.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (note.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Permission denied: you can only delete your own notes',
      });
    }

    const id = note._id.toString();
    const visibility = note.visibility;
    await note.deleteOne();

    const io = req.app.get('io');
    if (io) {
      if (visibility === 'shared') {
        io.emit('note:deleted', { _id: id });
      } else {
        io.to(`user:${req.user._id.toString()}`).emit('note:deleted', { _id: id });
      }
    }

    return res.json({ message: 'Note deleted', _id: id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
