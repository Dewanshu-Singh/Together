import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Menu, Plus } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TimeProvider } from './context/TimeContext';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import AnimatedBackground from './components/AnimatedBackground';
import Sidebar from './components/Sidebar';
import LiveDailyTimer from './components/LiveDailyTimer';
import TaskModal from './components/TaskModal';
import RescheduleModal from './components/RescheduleModal';
import ToastContainer from './components/ToastContainer';
import CelebrationPopup from './components/CelebrationPopup';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MySchedulePage from './pages/MySchedulePage';
import OurSchedulePage from './pages/OurSchedulePage';
import CalendarPage from './pages/CalendarPage';
import SharedGoalsPage from './pages/SharedGoalsPage';
import DailyNotesPage from './pages/DailyNotesPage';
import ActivityPage from './pages/ActivityPage';
import PersonalReportPage from './pages/PersonalReportPage';
import SettingsPage from './pages/SettingsPage';

function WorkspaceShell() {
  const { user, loading, logout } = useAuth();
  const { createTask, updateTask } = useAppData();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultTaskDate, setDefaultTaskDate] = useState('');
  const [rescheduleTask, setRescheduleTask] = useState(null);

  useEffect(() => {
    const theme = user?.username === 'himshri' ? 'himshri' : 'dewanshu';
    document.documentElement.setAttribute('data-theme', theme);
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <AnimatedBackground />
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-14 h-14 rounded-2xl overflow-hidden border border-white/20 flex items-center justify-center shadow-lg"
        >
          <img src="/logo.png" alt="Together Logo" className="w-full h-full object-cover" />
        </motion.div>
        <p className="text-xs text-slate-300">Opening your shared space...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const isPink = user.username === 'himshri';

  const handleOpenNewTask = (date = '') => {
    setEditingTask(null);
    setDefaultTaskDate(date);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setDefaultTaskDate(task.date);
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await updateTask(editingTask._id, payload);
    } else {
      await createTask(payload);
    }
  };

  const handleReschedule = async (id, payload) => {
    await updateTask(id, payload);
  };

  return (
    <div className="min-h-screen flex">
      <AnimatedBackground />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-black/75 backdrop-blur-xl border-b border-white/10 px-4 py-3 flex items-center justify-between gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <img src="/logo.png" alt="Together Logo" className="w-6 h-6 rounded-lg object-cover shrink-0" />
            <span className="font-display font-bold text-sm text-white truncate">Together</span>
            <span className="text-xs">{user.avatar}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleOpenNewTask('')}
              className="btn-primary py-1.5 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Task</span>
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500/20"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Compact timer on non-dashboard tabs */}
        {activeTab !== 'dashboard' && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <LiveDailyTimer compact />
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 14, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardPage
                  onOpenNewTask={handleOpenNewTask}
                  onEditTask={handleEditTask}
                  onRescheduleTask={setRescheduleTask}
                />
              )}
              {activeTab === 'my-schedule' && (
                <MySchedulePage
                  onOpenNewTask={handleOpenNewTask}
                  onEditTask={handleEditTask}
                  onRescheduleTask={setRescheduleTask}
                />
              )}
              {activeTab === 'our-schedule' && (
                <OurSchedulePage
                  onOpenNewTask={handleOpenNewTask}
                  onEditTask={handleEditTask}
                  onRescheduleTask={setRescheduleTask}
                />
              )}
              {activeTab === 'calendar' && (
                <CalendarPage
                  onOpenNewTask={handleOpenNewTask}
                  onEditTask={handleEditTask}
                  onRescheduleTask={setRescheduleTask}
                />
              )}
              {activeTab === 'goals' && <SharedGoalsPage />}
              {activeTab === 'notes' && <DailyNotesPage />}
              {activeTab === 'activity' && <ActivityPage />}
              {activeTab === 'reports' && <PersonalReportPage />}
              {activeTab === 'settings' && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
        defaultDate={defaultTaskDate}
      />

      <RescheduleModal
        task={rescheduleTask}
        onClose={() => setRescheduleTask(null)}
        onReschedule={handleReschedule}
      />

      <ToastContainer />
      <CelebrationPopup />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TimeProvider>
        <AppDataProvider>
          <WorkspaceShell />
        </AppDataProvider>
      </TimeProvider>
    </AuthProvider>
  );
}
