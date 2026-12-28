import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      enum: ['dewanshu', 'himshri'],
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatar: {
      type: String,
      default: '✨',
    },
    accentColor: {
      type: String,
      default: 'violet',
      enum: ['violet', 'pink', 'lavender', 'rose'],
    },
    bio: {
      type: String,
      default: '',
      maxlength: 200,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
