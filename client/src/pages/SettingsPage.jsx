import { useState } from 'react';
import { motion } from 'framer-motion';
import { KeyRound, LogOut, Settings as SettingsIcon, UserCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';

const AVATARS = ['🌙', '🌸', '✨', '💚', '🩷', '🦋', '☀️', '🚀'];

export default function SettingsPage() {
  const { user, updateUserInList, logout } = useAuth();
  const isPink = user?.username === 'himshri';
  const { pushToast } = useAppData();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [avatar, setAvatar] = useState(user?.avatar || '✨');
  const [bio, setBio] = useState(user?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.patch('/auth/profile', { displayName, avatar, bio });
      updateUserInList(res.user);
      pushToast('Profile updated ✨', 'success');
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await api.patch('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      pushToast('Password changed successfully', 'success');
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <SettingsIcon className={`w-6 h-6 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
          Account Settings
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Customize your profile, avatar, and security for Together ❤️
        </p>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSaveProfile}
        className="glass-card p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <UserCheck className={`w-4 h-4 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
          <span>Profile Customization</span>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-2">Choose Avatar</label>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((av) => (
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                key={av}
                onClick={() => setAvatar(av)}
                className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border transition ${
                  avatar === av
                    ? isPink
                      ? 'bg-pink-500/25 border-pink-400/60 scale-105'
                      : 'bg-emerald-500/25 border-emerald-400/60 scale-105'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                }`}
              >
                {av}
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1.5">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="input-dark"
            required
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1.5">Status / Bio</label>
          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="What are you focusing on?"
            className="input-dark"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </motion.form>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        onSubmit={handleChangePassword}
        className="glass-card p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <KeyRound className={`w-4 h-4 ${isPink ? 'text-pink-300' : 'text-emerald-300'}`} />
          <span>Change Password</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-dark"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-dark"
              minLength={6}
              required
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPw} className="btn-primary">
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </motion.form>

      <div className="glass-card p-5 flex items-center justify-between border-rose-500/20">
        <div>
          <h4 className="text-sm font-semibold text-white">Sign Out</h4>
          <p className="text-xs text-slate-400">End your current session on this device</p>
        </div>
        <button
          onClick={logout}
          className="btn-ghost text-rose-300 hover:bg-rose-500/15 border-rose-500/25"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
