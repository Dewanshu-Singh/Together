import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'task_created',
        'task_updated',
        'task_completed',
        'task_reopened',
        'task_rescheduled',
        'task_deleted',
        'goal_created',
        'goal_updated',
        'goal_completed',
        'goal_deleted',
        'note_created',
        'highlight_created',
      ],
    },
    entityType: {
      type: String,
      required: true,
      enum: ['task', 'goal', 'note', 'highlight'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    summary: {
      type: String,
      required: true,
      maxlength: 300,
    },
    date: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
