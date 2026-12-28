import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      setUsers(data.users || []);
    } catch {
      setUser(null);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (username, password) => {
    const data = await api.post('/auth/login', { username, password });
    setUser(data.user);
    setUsers(data.users || []);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      setUser(null);
      setUsers([]);
    }
  };

  const updateUserInList = useCallback((updatedUser) => {
    setUsers((prev) =>
      prev.map((u) => (u._id === updatedUser._id ? { ...u, ...updatedUser } : u))
    );
    setUser((prev) => (prev && prev._id === updatedUser._id ? { ...prev, ...updatedUser } : prev));
  }, []);

  const updatePresence = useCallback(({ userId, isOnline, lastSeen }) => {
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, isOnline, lastSeen } : u))
    );
  }, []);

  const partner = users.find((u) => user && u._id !== user._id) || null;
  const dewanshu = users.find((u) => u.username === 'dewanshu') || null;
  const himshri = users.find((u) => u.username === 'himshri') || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        partner,
        users,
        dewanshu,
        himshri,
        loading,
        login,
        logout,
        refreshMe,
        updateUserInList,
        updatePresence,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
