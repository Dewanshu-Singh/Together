export const IST_TZ = 'Asia/Kolkata';

export function getISTSnapshot(nowMs = Date.now()) {
  const d = new Date(nowMs);
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = {};
  for (const p of formatter.formatToParts(d)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }

  const hour24 = parts.hour === '24' ? '00' : parts.hour;
  const hNum = parseInt(hour24, 10);
  const mNum = parseInt(parts.minute, 10);
  const sNum = parseInt(parts.second, 10);

  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const hhmm = `${hour24}:${parts.minute}`;
  const time24 = `${hour24}:${parts.minute}:${parts.second}`;

  const period = hNum >= 12 ? 'PM' : 'AM';
  const h12 = String(hNum % 12 === 0 ? 12 : hNum % 12).padStart(2, '0');
  const time12 = `${h12}:${parts.minute}:${parts.second} ${period}`;

  const secondsElapsed = hNum * 3600 + mNum * 60 + sNum;
  const secondsRemaining = 86400 - secondsElapsed;
  const percentCompleted = Number(((secondsElapsed / 86400) * 100).toFixed(2));

  const remH = String(Math.floor(secondsRemaining / 3600)).padStart(2, '0');
  const remM = String(Math.floor((secondsRemaining % 3600) / 60)).padStart(2, '0');
  const remS = String(secondsRemaining % 60).padStart(2, '0');

  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TZ,
    weekday: 'long',
  }).format(d);

  const displayDate = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TZ,
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);

  return {
    dateStr,
    hhmm,
    time24,
    time12,
    hours: hour24,
    minutes: parts.minute,
    seconds: parts.second,
    weekday,
    displayDate,
    secondsElapsed,
    secondsRemaining,
    remainingFormatted: `${remH}h ${remM}m ${remS}s`,
    percentCompleted,
  };
}

export function shiftDateStr(dateStr, deltaDays) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function getWeekDates(centerDateStr) {
  const d = new Date(`${centerDateStr}T00:00:00Z`);
  const dayOfWeek = d.getUTCDay(); // 0=Sun..6=Sat
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const start = shiftDateStr(centerDateStr, mondayOffset);
  return Array.from({ length: 7 }, (_, i) => shiftDateStr(start, i));
}

export function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const startDayOfWeek = firstDay.getUTCDay(); // 0..6
  const leading = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1; // Monday start
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const cells = [];
  const startDate = shiftDateStr(
    `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`,
    -leading
  );

  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7;
  for (let i = 0; i < totalCells; i++) {
    const dateStr = shiftDateStr(startDate, i);
    const cellMonth = parseInt(dateStr.slice(5, 7), 10) - 1;
    cells.push({
      dateStr,
      dayNum: parseInt(dateStr.slice(8, 10), 10),
      inCurrentMonth: cellMonth === monthIndex,
    });
  }
  return cells;
}

export function formatTime12(hhmm) {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  const h = parseInt(hStr, 10);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}
