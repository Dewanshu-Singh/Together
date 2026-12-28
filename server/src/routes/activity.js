import express from 'express';
import { ActivityLog } from '../models/ActivityLog.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { date, actorId, limit = 50 } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (actorId) filter.actorId = actorId;

    const activities = await ActivityLog.find(filter)
      .populate('actorId', 'username displayName avatar accentColor')
      .sort({ createdAt: -1 })
      .limit(Math.min(100, Number(limit) || 50));

    return res.json({ activities });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

export default router;
