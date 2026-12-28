import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

export async function ensureSeedUsers() {
  const accounts = [
    {
      username: 'dewanshu',
      displayName: 'Dewanshu',
      password: process.env.DEWANSHU_DEFAULT_PASSWORD || 'dewanshu@together',
      avatar: '🌙',
      accentColor: 'violet',
      bio: 'Building our future, one day at a time.',
    },
    {
      username: 'himshri',
      displayName: 'Himshri',
      password: process.env.HIMSHRI_DEFAULT_PASSWORD || 'himshri@together',
      avatar: '🌸',
      accentColor: 'pink',
      bio: 'Turning everyday moments into milestones.',
    },
  ];

  for (const acc of accounts) {
    const existing = await User.findOne({ username: acc.username });
    if (!existing) {
      const passwordHash = await bcrypt.hash(acc.password, 12);
      await User.create({
        username: acc.username,
        displayName: acc.displayName,
        passwordHash,
        avatar: acc.avatar,
        accentColor: acc.accentColor,
        bio: acc.bio,
      });
      console.log(`Seeded authorized user: ${acc.displayName}`);
    }
  }
}
