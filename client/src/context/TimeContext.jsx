import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { getISTSnapshot } from '../lib/time';

const TimeContext = createContext(null);

export function TimeProvider({ children }) {
  const offsetRef = useRef(0);
  const lastDateRef = useRef(getISTSnapshot().dateStr);
  const [snapshot, setSnapshot] = useState(() => getISTSnapshot());
  const [dayRolloverCount, setDayRolloverCount] = useState(0);

  const applyServerTime = useCallback((serverTimestamp) => {
    if (typeof serverTimestamp === 'number') {
      offsetRef.current = serverTimestamp - Date.now();
      const next = getISTSnapshot(Date.now() + offsetRef.current);
      if (next.dateStr !== lastDateRef.current) {
        lastDateRef.current = next.dateStr;
        setDayRolloverCount((c) => c + 1);
      }
      setSnapshot(next);
    }
  }, []);

  useEffect(() => {
    api
      .get('/time')
      .then((data) => applyServerTime(data.serverTimestamp))
      .catch(() => {});

    const timer = setInterval(() => {
      const next = getISTSnapshot(Date.now() + offsetRef.current);
      if (next.dateStr !== lastDateRef.current) {
        lastDateRef.current = next.dateStr;
        setDayRolloverCount((c) => c + 1);
      }
      setSnapshot(next);
    }, 1000);

    return () => clearInterval(timer);
  }, [applyServerTime]);

  return (
    <TimeContext.Provider value={{ ...snapshot, dayRolloverCount, applyServerTime }}>
      {children}
    </TimeContext.Provider>
  );
}

export function useSyncedTime() {
  return useContext(TimeContext);
}
