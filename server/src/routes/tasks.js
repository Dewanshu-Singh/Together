import express from 'express';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';
import { getISTDateString } from '../utils/time.js';

const router = express.Router();

router.use(requireAuth);

function computeStreakForDates(completedDatesSet, todayStr) {
  let streak = 0;
  const cursor = new Date(`${todayStr}T00:00:00Z`);

  // Check if today has a completion; if not, start checking from yesterday
  if (!completedDatesSet.has(todayStr)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (true) {
    const y = cursor.getUTCFullYear();
    const m = String(cursor.getUTCMonth() + 1).padStart(2, '0');
    const d = String(cursor.getUTCDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    if (completedDatesSet.has(key)) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

router.get('/streaks', async (req, res) => {
  try {
    const todayStr = getISTDateString();
    const users = await User.find({}).sort({ username: 1 });
    const completedTasks = await Task.find({ completed: true }).select('ownerId date');

    const datesByUser = {};
    for (const u of users) {
      datesByUser[u._id.toString()] = new Set();
    }
    for (const t of completedTasks) {
      const uid = t.ownerId.toString();
      if (datesByUser[uid]) {
        datesByUser[uid].add(t.date);
      }
    }

    const streaks = {};
    for (const u of users) {
      const uid = u._id.toString();
      streaks[u.username] = {
        userId: uid,
        displayName: u.displayName,
        streak: computeStreakForDates(datesByUser[uid], todayStr),
        totalCompletedDays: datesByUser[uid].size,
      };
    }

    return res.json({ today: todayStr, streaks });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to compute streaks' });
  }
});

function shiftDateUTC(dateStr, deltaDays) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeLongestStreak(completedDatesSet) {
  if (completedDatesSet.size === 0) return 0;
  const sorted = Array.from(completedDatesSet).sort();
  let best = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (shiftDateUTC(sorted[i - 1], 1) === sorted[i]) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

router.get('/analytics', async (req, res) => {
  try {
    const days = Math.min(30, Math.max(7, Number(req.query.days) || 14));
    const todayStr = getISTDateString();
    const users = await User.find({}).sort({ username: 1 });
    const allTasks = await Task.find({}).select('ownerId date completed priority category');

    const dateWindow = [];
    for (let i = days - 1; i >= 0; i--) {
      dateWindow.push(shiftDateUTC(todayStr, -i));
    }

    const reports = {};

    for (const u of users) {
      const uid = u._id.toString();
      const userTasks = allTasks.filter((t) => t.ownerId.toString() === uid);

      const byDate = {};
      const completedDatesSet = new Set();
      const catMap = {};
      const prioMap = {
        High: { total: 0, completed: 0 },
        Medium: { total: 0, completed: 0 },
        Low: { total: 0, completed: 0 },
      };

      let totalCompleted = 0;

      for (const t of userTasks) {
        if (!byDate[t.date]) byDate[t.date] = { total: 0, completed: 0 };
        byDate[t.date].total += 1;
        if (t.completed) {
          byDate[t.date].completed += 1;
          totalCompleted += 1;
          completedDatesSet.add(t.date);
        }

        const cat = t.category || 'Personal';
        if (!catMap[cat]) catMap[cat] = { category: cat, total: 0, completed: 0 };
        catMap[cat].total += 1;
        if (t.completed) catMap[cat].completed += 1;

        if (prioMap[t.priority]) {
          prioMap[t.priority].total += 1;
          if (t.completed) prioMap[t.priority].completed += 1;
        }
      }

      const dailyHistory = dateWindow.map((d) => {
        const entry = byDate[d] || { total: 0, completed: 0 };
        const rate = entry.total > 0 ? Math.round((entry.completed / entry.total) * 100) : 0;
        return {
          date: d,
          total: entry.total,
          completed: entry.completed,
          pending: entry.total - entry.completed,
          rate,
        };
      });

      const last7 = dailyHistory.slice(-7);
      const prev7 = dailyHistory.slice(-14, -7);

      const sumRate = (arr) => {
        const tot = arr.reduce((acc, x) => acc + x.total, 0);
        const comp = arr.reduce((acc, x) => acc + x.completed, 0);
        return tot > 0 ? Math.round((comp / tot) * 100) : 0;
      };

      const thisWeekRate = sumRate(last7);
      const prevWeekRate = sumRate(prev7);
      const improvementDelta = thisWeekRate - prevWeekRate;

      let bestDay = null;
      for (const [d, val] of Object.entries(byDate)) {
        if (val.completed > 0) {
          const r = Math.round((val.completed / val.total) * 100);
          if (!bestDay || val.completed > bestDay.completed || (val.completed === bestDay.completed && r > bestDay.rate)) {
            bestDay = { date: d, completed: val.completed, total: val.total, rate: r };
          }
        }
      }

      const categoryBreakdown = Object.values(catMap)
        .map((c) => ({
          ...c,
          rate: c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0,
        }))
        .sort((a, b) => b.total - a.total);

      reports[u.username] = {
        user: {
          _id: uid,
          username: u.username,
          displayName: u.displayName,
          avatar: u.avatar,
        },
        summary: {
          totalTasks: userTasks.length,
          totalCompleted,
          overallRate: userTasks.length > 0 ? Math.round((totalCompleted / userTasks.length) * 100) : 0,
          thisWeekRate,
          prevWeekRate,
          improvementDelta,
          currentStreak: computeStreakForDates(completedDatesSet, todayStr),
          longestStreak: computeLongestStreak(completedDatesSet),
          bestDay,
        },
        dailyHistory,
        categoryBreakdown,
        priorityBreakdown: prioMap,
      };
    }

    return res.json({ today: todayStr, days, reports });
  } catch (err) {
    console.error('Analytics error:', err);
    return res.status(500).json({ error: 'Failed to compute analytics' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { date, startDate, endDate, ownerId, priority, status } = req.query;
    const filter = {};

    if (date) {
      filter.date = date;
    } else if (startDate && endDate) {
      filter.date = { $gte: startDate, $lte: endDate };
    }

    if (ownerId) {
      filter.ownerId = ownerId;
    }
    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      filter.priority = priority;
    }
    if (status === 'completed') {
      filter.completed = true;
    } else if (status === 'pending') {
      filter.completed = false;
    }

    const tasks = await Task.find(filter)
      .populate('ownerId', 'username displayName avatar accentColor')
      .sort({ date: 1, startTime: 1, createdAt: 1 });

    return res.json({ tasks });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, date, startTime, endTime, priority, category, notes } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const task = await Task.create({
      ownerId: req.user._id, // Strict ownership: always the authenticated user
      title: title.trim(),
      description: (description || '').trim(),
      date: date || getISTDateString(),
      startTime: startTime || '09:00',
      endTime: endTime || '10:00',
      priority: ['Low', 'Medium', 'High'].includes(priority) ? priority : 'Medium',
      category: (category || 'Personal').trim(),
      notes: (notes || '').trim(),
    });

    const populated = await task.populate('ownerId', 'username displayName avatar accentColor');
    const io = req.app.get('io');
    if (io) {
      io.emit('task:created', populated);
    }

    await logActivity({
      io,
      actorId: req.user._id,
      action: 'task_created',
      entityType: 'task',
      entityId: task._id,
      summary: `${req.user.displayName} added "${task.title}" for ${task.date}`,
      date: task.date,
    });

    return res.status(201).json({ task: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create task' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Strict RBAC enforcement on backend
    if (task.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Permission denied: you can only modify your own tasks',
      });
    }

    const prevDate = task.date;
    const prevStart = task.startTime;
    const prevCompleted = task.completed;

    const allowedFields = [
      'title',
      'description',
      'date',
      'startTime',
      'endTime',
      'priority',
      'category',
      'completed',
      'notes',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    if (req.body.completed !== undefined) {
      task.completedAt = req.body.completed ? new Date() : null;
    }

    await task.save();
    const populated = await task.populate('ownerId', 'username displayName avatar accentColor');

    const io = req.app.get('io');
    if (io) {
      io.emit('task:updated', populated);
    }

    let action = 'task_updated';
    let summary = `${req.user.displayName} updated "${task.title}"`;

    if (req.body.completed !== undefined && req.body.completed !== prevCompleted) {
      action = task.completed ? 'task_completed' : 'task_reopened';
      summary = task.completed
        ? `${req.user.displayName} completed "${task.title}"`
        : `${req.user.displayName} reopened "${task.title}"`;
    } else if (
      (req.body.date && req.body.date !== prevDate) ||
      (req.body.startTime && req.body.startTime !== prevStart)
    ) {
      action = 'task_rescheduled';
      summary = `${req.user.displayName} rescheduled "${task.title}" to ${task.date} at ${task.startTime}`;
    }

    await logActivity({
      io,
      actorId: req.user._id,
      action,
      entityType: 'task',
      entityId: task._id,
      summary,
      date: task.date,
    });

    return res.json({ task: populated });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update task' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Strict RBAC enforcement on backend
    if (task.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Permission denied: you can only delete your own tasks',
      });
    }

    const title = task.title;
    const date = task.date;
    const taskId = task._id;

    await task.deleteOne();

    const io = req.app.get('io');
    if (io) {
      io.emit('task:deleted', { _id: taskId.toString() });
    }

    await logActivity({
      io,
      actorId: req.user._id,
      action: 'task_deleted',
      entityType: 'task',
      entityId: taskId,
      summary: `${req.user.displayName} removed "${title}"`,
      date,
    });

    return res.json({ message: 'Task deleted', _id: taskId });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
