const IST_TIMEZONE = 'Asia/Kolkata';

export function getISTParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = {};
  for (const p of formatter.formatToParts(date)) {
    if (p.type !== 'literal') {
      parts[p.type] = p.value;
    }
  }

  const hour = parts.hour === '24' ? '00' : parts.hour;
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const timeStr = `${hour}:${parts.minute}:${parts.second}`;
  const hhmm = `${hour}:${parts.minute}`;

  const secondsElapsed =
    parseInt(hour, 10) * 3600 +
    parseInt(parts.minute, 10) * 60 +
    parseInt(parts.second, 10);

  const totalDaySeconds = 86400;
  const secondsRemaining = totalDaySeconds - secondsElapsed;
  const percentCompleted = Number(((secondsElapsed / totalDaySeconds) * 100).toFixed(2));

  return {
    timezone: IST_TIMEZONE,
    serverTimestamp: date.getTime(),
    dateStr,
    timeStr,
    hhmm,
    secondsElapsed,
    secondsRemaining,
    percentCompleted,
  };
}

export function getISTDateString(date = new Date()) {
  return getISTParts(date).dateStr;
}
