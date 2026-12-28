import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { useSyncedTime } from './TimeContext';

const AppDataContext = createContext(null);

function upsertById(list, item) {
  const idx = list.findIndex((x) => x._id === item._id);
  if (idx === -1) return [item, ...list];
  const copy = [...list];
  copy[idx] = item;
  return copy;
}

function upsertTaskSorted(list, task) {
  const filtered = list.filter((t) => t._id !== task._id);
  return [...filtered, task].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.startTime !== b.startTime) return a.startTime.localeCompare(b.startTime);
    return (a.createdAt || '').localeCompare(b.createdAt || '');
  });
}

export function AppDataProvider({ children }) {
  const { user, updatePresence, updateUserInList } = useAuth();
  const { dateStr, dayRolloverCount, applyServerTime } = useSyncedTime();

  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [activities, setActivities] = useState([]);
  const [streaks, setStreaks] = useState({});
  const [analytics, setAnalytics] = useState({});
  const [socketConnected, setSocketConnected] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [celebration, setCelebration] = useState(null);
  const celebrationCountRef = useRef(0);
  const celebrationTimerRef = useRef(null);
  const socketRef = useRef(null);

  const CELEBRATION_MESSAGES = [
    'Great! ✨',
    'Going Amazing! 🚀',
    'Keep Flowing! 💫',
    'Crushing It! 💪',
    'Unstoppable! 🔥',
    'So Proud of You! ❤️',
    'Pure Magic! 🌸',
  ];

  const triggerCelebration = useCallback(() => {
    const idx = celebrationCountRef.current % CELEBRATION_MESSAGES.length;
    celebrationCountRef.current += 1;
    const message = CELEBRATION_MESSAGES[idx];
    setCelebration({ id: Date.now(), message });
    if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
    celebrationTimerRef.current = setTimeout(() => {
      setCelebration(null);
    }, 2000);
  }, []);

  const pushToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const fetchAllData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [tasksRes, goalsRes, notesRes, highlightsRes, actRes, streakRes, analyticsRes] =
        await Promise.all([
          api.get('/tasks'),
          api.get('/goals'),
          api.get('/notes'),
          api.get('/highlights'),
          api.get('/activity?limit=50'),
          api.get('/tasks/streaks'),
          api.get('/tasks/analytics?days=14'),
        ]);
      setTasks(tasksRes.tasks || []);
      setGoals(goalsRes.goals || []);
      setNotes(notesRes.notes || []);
      setHighlights(highlightsRes.highlights || []);
      setActivities(actRes.activities || []);
      setStreaks(streakRes.streaks || {});
      setAnalytics(analyticsRes.reports || {});
    } catch (err) {
      pushToast(err.message || 'Failed to sync workspace', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [user, pushToast]);

  const refreshStreaks = useCallback(async () => {
    if (!user) return;
    try {
      const [streakRes, analyticsRes] = await Promise.all([
        api.get('/tasks/streaks'),
        api.get('/tasks/analytics?days=14'),
      ]);
      setStreaks(streakRes.streaks || {});
      setAnalytics(analyticsRes.reports || {});
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchAllData();
    } else {
      setTasks([]);
      setGoals([]);
      setNotes([]);
      setHighlights([]);
      setActivities([]);
      setStreaks({});
    }
  }, [user, fetchAllData, dayRolloverCount]);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setSocketConnected(false);
      return;
    }

    const socket = io('/', {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      fetchAllData();
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('time:sync', (parts) => {
      if (parts?.serverTimestamp) {
        applyServerTime(parts.serverTimestamp);
      }
    });

    socket.on('presence:update', (payload) => {
      updatePresence(payload);
    });

    socket.on('user:updated', (updatedUser) => {
      updateUserInList(updatedUser);
    });

    socket.on('task:created', (task) => {
      setTasks((prev) => upsertTaskSorted(prev, task));
      refreshStreaks();
    });

    socket.on('task:updated', (task) => {
      setTasks((prev) => upsertTaskSorted(prev, task));
      refreshStreaks();
    });

    socket.on('task:deleted', ({ _id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== _id));
      refreshStreaks();
    });

    socket.on('goal:created', (goal) => {
      setGoals((prev) => upsertById(prev, goal));
    });

    socket.on('goal:updated', (goal) => {
      setGoals((prev) => upsertById(prev, goal));
    });

    socket.on('goal:deleted', ({ _id }) => {
      setGoals((prev) => prev.filter((g) => g._id !== _id));
    });

    socket.on('note:created', (note) => {
      setNotes((prev) => upsertById(prev, note));
    });

    socket.on('note:updated', (note) => {
      setNotes((prev) => upsertById(prev, note));
    });

    socket.on('note:deleted', ({ _id }) => {
      setNotes((prev) => prev.filter((n) => n._id !== _id));
    });

    socket.on('highlight:created', (highlight) => {
      setHighlights((prev) => upsertById(prev, highlight));
    });

    socket.on('highlight:deleted', ({ _id }) => {
      setHighlights((prev) => prev.filter((h) => h._id !== _id));
    });

    socket.on('activity:created', (activity) => {
      setActivities((prev) => {
        if (prev.some((a) => a._id === activity._id)) return prev;
        return [activity, ...prev].slice(0, 60);
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, applyServerTime, fetchAllData, refreshStreaks, updatePresence, updateUserInList]);

  // CRUD actions with optimistic/immediate feedback & error toast
  const createTask = async (payload) => {
    const res = await api.post('/tasks', payload);
    setTasks((prev) => upsertTaskSorted(prev, res.task));
    refreshStreaks();
    pushToast('Task added to your schedule', 'success');
    return res.task;
  };

  const updateTask = async (id, payload) => {
    const res = await api.patch(`/tasks/${id}`, payload);
    setTasks((prev) => upsertTaskSorted(prev, res.task));
    refreshStreaks();
    if (payload.completed === true) {
      triggerCelebration();
    }
    return res.task;
  };

  const deleteTask = async (id) => {
    await api.del(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    refreshStreaks();
    pushToast('Task removed', 'info');
  };

  const createGoal = async (payload) => {
    const res = await api.post('/goals', payload);
    setGoals((prev) => upsertById(prev, res.goal));
    pushToast('Shared goal created ✨', 'success');
    return res.goal;
  };

  const updateGoal = async (id, payload) => {
    const res = await api.patch(`/goals/${id}`, payload);
    setGoals((prev) => upsertById(prev, res.goal));
    return res.goal;
  };

  const deleteGoal = async (id) => {
    await api.del(`/goals/${id}`);
    setGoals((prev) => prev.filter((g) => g._id !== id));
    pushToast('Goal removed', 'info');
  };

  const createNote = async (payload) => {
    const res = await api.post('/notes', payload);
    setNotes((prev) => upsertById(prev, res.note));
    pushToast('Note saved', 'success');
    return res.note;
  };

  const updateNote = async (id, payload) => {
    const res = await api.patch(`/notes/${id}`, payload);
    setNotes((prev) => upsertById(prev, res.note));
    return res.note;
  };

  const deleteNote = async (id) => {
    await api.del(`/notes/${id}`);
    setNotes((prev) => prev.filter((n) => n._id !== id));
    pushToast('Note deleted', 'info');
  };

  const createHighlight = async (payload) => {
    const res = await api.post('/highlights', { ...payload, date: payload.date || dateStr });
    setHighlights((prev) => upsertById(prev, res.highlight));
    pushToast('Daily highlight shared ❤️', 'success');
    return res.highlight;
  };

  const deleteHighlight = async (id) => {
    await api.del(`/highlights/${id}`);
    setHighlights((prev) => prev.filter((h) => h._id !== id));
  };

  return (
    <AppDataContext.Provider
      value={{
        tasks,
        goals,
        notes,
        highlights,
        activities,
        streaks,
        analytics,
        socketConnected,
        loadingData,
        toasts,
        celebration,
        pushToast,
        fetchAllData,
        createTask,
        updateTask,
        deleteTask,
        createGoal,
        updateGoal,
        deleteGoal,
        createNote,
        updateNote,
        deleteNote,
        createHighlight,
        deleteHighlight,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  return useContext(AppDataContext);
}
