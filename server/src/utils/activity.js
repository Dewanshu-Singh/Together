import { ActivityLog } from '../models/ActivityLog.js';
import { getISTDateString } from './time.js';

export async function logActivity({ io, actorId, action, entityType, entityId, summary, date }) {
  try {
    const doc = await ActivityLog.create({
      actorId,
      action,
      entityType,
      entityId,
      summary,
      date: date || getISTDateString(),
    });
    const populated = await doc.populate('actorId', 'username displayName avatar accentColor');
    if (io) {
      io.emit('activity:created', populated);
    }
    return populated;
  } catch (err) {
    console.error('Activity log error:', err.message);
    return null;
  }
}
