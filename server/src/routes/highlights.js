import express from 'express';
import { DailyHighlight } from '../models/DailyHighlight.js';
import { requireAuth } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';
import { getISTDateString } from '../utils/time.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    const filter = date ? { date } : {};
    const highlights = await DailyHighlight.find(filter)
      .populate('ownerId', 'username displayName avatar accentColor')
      .sort({ createdAt: -1 })
      .limit(40);
    return res.json({ highlights });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch highlights' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { text, emoji, date } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Highlight text is required' });
    }

    const highlight = await DailyHighlight.create({
      ownerId: req.user._id,
      date: date || getISTDateString(),
      text: text.trim(),
      emoji: (emoji || '✨').trim(),
    });

    const populated = await highlight.populate('ownerId', 'username displayName avatar accentColor');
    const io = req.app.get('io');
    if (io) {
      io.emit('highlight:created', populated);
    }

    await logActivity({
      io,
      actorId: req.user._id,
      action: 'highlight_created',
      entityType: 'highlight',
      entityId: highlight._id,
      summary: `${req.user.displayName} shared a daily highlight: "${highlight.text.slice(0, 60)}"`,
      date: highlight.date,
    });

    return res.status(201).json({ highlight: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create highlight' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const highlight = await DailyHighlight.findById(req.params.id);
    if (!highlight) {
      return res.status(404).json({ error: 'Highlight not found' });
    }

    if (highlight.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Permission denied: you can only delete your own highlights',
      });
    }

    const id = highlight._id.toString();
    await highlight.deleteOne();

    const io = req.app.get('io');
    if (io) {
      io.emit('highlight:deleted', { _id: id });
    }

    return res.json({ message: 'Highlight deleted', _id: id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete highlight' });
  }
});

export default router;
