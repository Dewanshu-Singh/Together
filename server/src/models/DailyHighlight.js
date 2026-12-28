import mongoose from 'mongoose';

const dailyHighlightSchema = new mongoose.Schema(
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
    text: {
      type: String,
      required: [true, 'Highlight text is required'],
      trim: true,
      maxlength: 400,
    },
    emoji: {
      type: String,
      default: '✨',
      maxlength: 10,
    },
  },
  { timestamps: true }
);

export const DailyHighlight = mongoose.model('DailyHighlight', dailyHighlightSchema);
