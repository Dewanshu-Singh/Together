import express from 'express';
import { SharedGoal } from '../models/SharedGoal.js';
import { requireAuth } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';
import { getISTDateString } from '../utils/time.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const goals = await SharedGoal.find({})
      .populate('createdBy', 'username displayName avatar accentColor')
      .sort({ completed: 1, createdAt: -1 });
    return res.json({ goals });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch shared goals' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, category, targetDate, progress, milestones } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Goal title is required' });
    }

    const goal = await SharedGoal.create({
      createdBy: req.user._id,
      title: title.trim(),
      description: (description || '').trim(),
      category: (category || 'Together').trim(),
      targetDate: targetDate || '',
      progress: Number(progress) || 0,
      completed: Number(progress) >= 100,
      milestones: Array.isArray(milestones) ? milestones : [],
    });

    const populated = await goal.populate('createdBy', 'username displayName avatar accentColor');
    const io = req.app.get('io');
    if (io) {
      io.emit('goal:created', populated);
    }

    await logActivity({
      io,
      actorId: req.user._id,
      action: 'goal_created',
      entityType: 'goal',
      entityId: goal._id,
      summary: `${req.user.displayName} created shared goal "${goal.title}"`,
      date: getISTDateString(),
    });

    return res.status(201).json({ goal: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create goal' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const goal = await SharedGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const prevCompleted = goal.completed;
    const { title, description, category, targetDate, progress, completed, milestones } = req.body;

    if (title !== undefined) goal.title = title;
    if (description !== undefined) goal.description = description;
    if (category !== undefined) goal.category = category;
    if (targetDate !== undefined) goal.targetDate = targetDate;
    if (Array.isArray(milestones)) {
      goal.milestones = milestones;
      if (progress === undefined && milestones.length > 0) {
        const doneCount = milestones.filter((m) => m.done).length;
        goal.progress = Math.round((doneCount / milestones.length) * 100);
      }
    }
    if (progress !== undefined) {
      goal.progress = Math.max(0, Math.min(100, Number(progress)));
    }
    if (completed !== undefined) {
      goal.completed = Boolean(completed);
      if (goal.completed) goal.progress = 100;
    } else {
      goal.completed = goal.progress >= 100;
    }

    await goal.save();
    const populated = await goal.populate('createdBy', 'username displayName avatar accentColor');

    const io = req.app.get('io');
    if (io) {
      io.emit('goal:updated', populated);
    }

    const action = !prevCompleted && goal.completed ? 'goal_completed' : 'goal_updated';
    const summary =
      action === 'goal_completed'
        ? `${req.user.displayName} marked shared goal "${goal.title}" complete!`
        : `${req.user.displayName} updated shared goal "${goal.title}" (${goal.progress}%)`;

    await logActivity({
      io,
      actorId: req.user._id,
      action,
      entityType: 'goal',
      entityId: goal._id,
      summary,
      date: getISTDateString(),
    });

    return res.json({ goal: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update goal' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const goal = await SharedGoal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const title = goal.title;
    const id = goal._id;
    await goal.deleteOne();

    const io = req.app.get('io');
    if (io) {
      io.emit('goal:deleted', { _id: id.toString() });
    }

    await logActivity({
      io,
      actorId: req.user._id,
      action: 'goal_deleted',
      entityType: 'goal',
      entityId: id,
      summary: `${req.user.displayName} deleted shared goal "${title}"`,
      date: getISTDateString(),
    });

    return res.json({ message: 'Goal deleted', _id: id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete goal' });
  }
});

export default router;
