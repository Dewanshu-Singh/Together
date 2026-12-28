import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { COOKIE_NAME } from '../middleware/auth.js';
import { getISTParts } from '../utils/time.js';

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

export function setupSocketIO(io) {
  // Track active socket count per userId so multiple devices/tabs work cleanly
  const activeSocketsByUser = new Map();

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = cookies[COOKIE_NAME];
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (!user || !['dewanshu', 'himshri'].includes(user.username)) {
        return next(new Error('Unauthorized account'));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid session'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    socket.join(`user:${userId}`);

    const count = (activeSocketsByUser.get(userId) || 0) + 1;
    activeSocketsByUser.set(userId, count);

    if (count === 1) {
      await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: new Date() });
      io.emit('presence:update', {
        userId,
        username: socket.user.username,
        isOnline: true,
        lastSeen: new Date().toISOString(),
      });
    }

    // Send synchronized IST server time immediately upon connection
    socket.emit('time:sync', getISTParts());

    socket.on('time:ping', (cb) => {
      if (typeof cb === 'function') {
        cb(getISTParts());
      }
    });

    socket.on('disconnect', async () => {
      const remaining = Math.max(0, (activeSocketsByUser.get(userId) || 1) - 1);
      if (remaining === 0) {
        activeSocketsByUser.delete(userId);
        const now = new Date();
        await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: now });
        io.emit('presence:update', {
          userId,
          username: socket.user.username,
          isOnline: false,
          lastSeen: now.toISOString(),
        });
      } else {
        activeSocketsByUser.set(userId, remaining);
      }
    });
  });

  // Periodic time sync every 30s to prevent client clock drift
  setInterval(() => {
    io.emit('time:sync', getISTParts());
  }, 30000);
}
