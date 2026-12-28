import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { COOKIE_NAME, getCookieOptions, requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

// Explicitly block public registration
router.post('/register', (req, res) => {
  return res.status(403).json({
    error: 'Public registration is disabled. Together is exclusively for Dewanshu and Himshri.',
  });
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const normalized = String(username).trim().toLowerCase();
    if (!['dewanshu', 'himshri'].includes(normalized)) {
      return res.status(401).json({ error: 'Access restricted to authorized accounts only' });
    }

    const user = await User.findOne({ username: normalized }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    user.lastSeen = new Date();
    await user.save();

    const token = signToken(user._id);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    const safeUser = await User.findById(user._id);
    const allUsers = await User.find({}).sort({ username: 1 });

    return res.json({
      user: safeUser,
      users: allUsers,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during login' });
  }
});

router.post('/logout', requireAuth, async (req, res) => {
  const clearOpts = { ...getCookieOptions() };
  delete clearOpts.maxAge;
  try {
    const now = new Date();
    await User.findByIdAndUpdate(req.user._id, {
      isOnline: false,
      lastSeen: now,
    });
    const io = req.app.get('io');
    if (io) {
      io.emit('presence:update', {
        userId: req.user._id.toString(),
        username: req.user.username,
        isOnline: false,
        lastSeen: now.toISOString(),
      });
    }
    res.clearCookie(COOKIE_NAME, clearOpts);
    return res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.clearCookie(COOKIE_NAME, clearOpts);
    return res.json({ message: 'Logged out' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const allUsers = await User.find({}).sort({ username: 1 });
    return res.json({
      user: req.user,
      users: allUsers,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load session' });
  }
});

router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const { displayName, avatar, accentColor, bio } = req.body;
    const updates = {};
    if (typeof displayName === 'string' && displayName.trim()) {
      updates.displayName = displayName.trim().slice(0, 40);
    }
    if (typeof avatar === 'string' && avatar.trim()) {
      updates.avatar = avatar.trim().slice(0, 12);
    }
    if (['violet', 'pink', 'lavender', 'rose'].includes(accentColor)) {
      updates.accentColor = accentColor;
    }
    if (typeof bio === 'string') {
      updates.bio = bio.trim().slice(0, 200);
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('user:updated', updatedUser);
    }

    return res.json({ user: updatedUser });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update profile' });
  }
});

router.patch('/password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update password' });
  }
});

export default router;
