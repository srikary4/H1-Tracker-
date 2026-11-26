export function formatDateISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateISO(isoString: string): Date {
  const [y, m, d] = isoString.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}

export function getPastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatDateISO(d);
}

export interface DayInfo {
  dateStr: string; // 'YYYY-MM-DD'
  dayName: string; // 'Mon', 'Tue', etc.
  dayShort: string; // 'M', 'T', etc.
  dayNumber: number; // 23
  isToday: boolean;
  isFuture: boolean;
  dateObj: Date;
}

// Get the 7 days of the current week (Monday to Sunday)
export function getCurrentWeekDays(referenceDate: Date = new Date()): DayInfo[] {
  const curr = new Date(referenceDate);
  const day = curr.getDay(); // 0 is Sunday, 1 is Monday...
  // Distance to Monday: if day === 0 (Sunday), diff is -6, else 1 - day
  const diffToMonday = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(curr);
  monday.setDate(curr.getDate() + diffToMonday);
  
  const week: DayInfo[] = [];
  const todayStr = getTodayISO();
  const todayObj = new Date();
  todayObj.setHours(0, 0, 0, 0);

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayShorts = ['M', 'T', 'W', 'Th', 'F', 'Sa', 'Su'];

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    d.setHours(0, 0, 0, 0);

    const dateStr = formatDateISO(d);
    week.push({
      dateStr,
      dayName: dayNames[i],
      dayShort: dayShorts[i],
      dayNumber: d.getDate(),
      isToday: dateStr === todayStr,
      isFuture: d.getTime() > todayObj.getTime(),
      dateObj: d
    });
  }

  return week;
}

// Generate the last N days (e.g. for a 30-day matrix or 84-day heatmap)
export function getRecentDays(count: number = 28): DayInfo[] {
  const days: DayInfo[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = getTodayISO();

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayShorts = ['Su', 'M', 'T', 'W', 'Th', 'F', 'Sa'];

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = formatDateISO(d);
    days.push({
      dateStr,
      dayName: dayNames[d.getDay()],
      dayShort: dayShorts[d.getDay()],
      dayNumber: d.getDate(),
      isToday: dateStr === todayStr,
      isFuture: false,
      dateObj: d
    });
  }
  return days;
}

// Get the days of a specific month for calendar view
export function getMonthDays(year: number, month: number): {
  days: (DayInfo & { inCurrentMonth: boolean })[];
  monthName: string;
} {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const todayStr = getTodayISO();
  const todayObj = new Date();
  todayObj.setHours(0, 0, 0, 0);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayShorts = ['Su', 'M', 'T', 'W', 'Th', 'F', 'Sa'];

  // Find Monday before or on firstDay
  const startDay = firstDay.getDay(); // 0 is Sun
  const padLeft = startDay === 0 ? 6 : startDay - 1; // Align to Monday start

  const result: (DayInfo & { inCurrentMonth: boolean })[] = [];

  // Previous month padding
  for (let i = padLeft; i > 0; i--) {
    const d = new Date(year, month, 1 - i);
    d.setHours(0, 0, 0, 0);
    const dateStr = formatDateISO(d);
    result.push({
      dateStr,
      dayName: dayNames[d.getDay()],
      dayShort: dayShorts[d.getDay()],
      dayNumber: d.getDate(),
      isToday: dateStr === todayStr,
      isFuture: d.getTime() > todayObj.getTime(),
      dateObj: d,
      inCurrentMonth: false
    });
  }

  // Current month days
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const d = new Date(year, month, i);
    d.setHours(0, 0, 0, 0);
    const dateStr = formatDateISO(d);
    result.push({
      dateStr,
      dayName: dayNames[d.getDay()],
      dayShort: dayShorts[d.getDay()],
      dayNumber: d.getDate(),
      isToday: dateStr === todayStr,
      isFuture: d.getTime() > todayObj.getTime(),
      dateObj: d,
      inCurrentMonth: true
    });
  }

  // Next month padding to fill out complete 7-day rows (up to 35 or 42)
  const remaining = (7 - (result.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i);
    d.setHours(0, 0, 0, 0);
    const dateStr = formatDateISO(d);
    result.push({
      dateStr,
      dayName: dayNames[d.getDay()],
      dayShort: dayShorts[d.getDay()],
      dayNumber: d.getDate(),
      isToday: dateStr === todayStr,
      isFuture: d.getTime() > todayObj.getTime(),
      dateObj: d,
      inCurrentMonth: false
    });
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return {
    days: result,
    monthName: monthNames[month]
  };
}
