import mongoose from 'mongoose';

const dailyNoteSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'],
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'Daily Reflection',
      maxlength: 160,
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: 5000,
    },
    visibility: {
      type: String,
      enum: ['personal', 'shared'],
      default: 'personal',
    },
    mood: {
      type: String,
      trim: true,
      default: 'Calm',
      maxlength: 30,
    },
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const DailyNote = mongoose.model('DailyNote', dailyNoteSchema);
