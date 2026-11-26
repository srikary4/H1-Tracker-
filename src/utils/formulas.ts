import { Habit, Priority } from '../types';
import { getCurrentWeekDays, getTodayISO, formatDateISO } from './dates';

/**
 * Calculates current consecutive day streak for a habit ending at today or yesterday.
 */
export function calculateHabitStreak(habit: Habit): { current: number; longest: number } {
  const history = habit.history || {};
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  // Scan backwards from today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if today or yesterday is completed
  const todayStr = getTodayISO();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = formatDateISO(yesterday);

  const isTodayDone = history[todayStr]?.completed;
  const isYesterdayDone = history[yesterdayStr]?.completed;

  // If neither today nor yesterday is done, current streak is 0
  if (isTodayDone || isYesterdayDone) {
    let checkDate = isTodayDone ? new Date(today) : new Date(yesterday);
    while (true) {
      const dateStr = formatDateISO(checkDate);
      if (history[dateStr]?.completed) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest historical streak by sorting all dates
  const dates = Object.keys(history)
    .filter(d => history[d]?.completed)
    .sort();

  if (dates.length > 0) {
    tempStreak = 1;
    maxStreak = 1;
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
  }

  return {
    current: currentStreak,
    longest: Math.max(maxStreak, currentStreak, habit.longestStreak || 0)
  };
}

/**
 * Computes weekly completion progress (e.g. 5/7 = 71%) for the current active week
 */
export function getWeeklyCompletion(habit: Habit, weekDays = getCurrentWeekDays()): {
  completedCount: number;
  totalDaysPast: number;
  percentage: number;
  targetHit: boolean;
} {
  let completedCount = 0;
  let totalDaysPast = 0;

  for (const day of weekDays) {
    if (!day.isFuture) {
      totalDaysPast++;
      if (habit.history[day.dateStr]?.completed) {
        completedCount++;
      }
    }
  }

  let requiredTarget = 7;
  if (habit.frequency === '5x/Week') requiredTarget = 5;
  if (habit.frequency === 'Weekly') requiredTarget = 1;

  const percentage = totalDaysPast > 0 ? Math.round((completedCount / totalDaysPast) * 100) : 0;
  const targetHit = completedCount >= Math.min(requiredTarget, totalDaysPast);

  return {
    completedCount,
    totalDaysPast,
    percentage,
    targetHit
  };
}

/**
 * Returns a Notion-style text formula progress bar, e.g. "■■■■■□□□ 62%"
 */
export function getNotionFormulaBar(percent: number, totalBlocks: number = 5): string {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = Math.round((clamped / 100) * totalBlocks);
  const empty = totalBlocks - filled;
  return `${'■'.repeat(filled)}${'□'.repeat(empty)} ${clamped}%`;
}

/**
 * Aggregates overall stats across all habits
 */
export function getWorkspaceStats(habits: Habit[]) {
  const todayStr = getTodayISO();
  const activeHabits = habits.filter(h => !h.archived);
  
  const todayCompleted = activeHabits.filter(h => h.history[todayStr]?.completed).length;
  const todayTotal = activeHabits.length;
  const todayRate = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  let totalStreakSum = 0;
  let highestStreak = 0;
  let totalStudyMinutes = 0;

  for (const habit of activeHabits) {
    totalStreakSum += habit.streak;
    if (habit.streak > highestStreak) highestStreak = habit.streak;

    // Sum total minutes logged
    for (const record of Object.values(habit.history)) {
      if (record.completed && record.value && habit.targetType === 'time') {
        totalStudyMinutes += record.value;
      }
    }
  }

  return {
    todayCompleted,
    todayTotal,
    todayRate,
    highestStreak,
    totalStudyHours: Math.round((totalStudyMinutes / 60) * 10) / 10,
    totalMinutes: totalStudyMinutes
  };
}

/**
 * Priority badge color palette in authentic Notion muted tones
 */
export function getPriorityColorClasses(priority: Priority): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (priority) {
    case 'High':
      return {
        bg: 'bg-rose-50 dark:bg-rose-950/40',
        text: 'text-rose-700 dark:text-rose-300',
        border: 'border-rose-200 dark:border-rose-800',
        dot: 'bg-rose-500'
      };
    case 'Medium':
      return {
        bg: 'bg-amber-50 dark:bg-amber-950/40',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-800',
        dot: 'bg-amber-500'
      };
    case 'Low':
      return {
        bg: 'bg-blue-50 dark:bg-blue-950/40',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-200 dark:border-blue-800',
        dot: 'bg-blue-500'
      };
  }
}

/**
 * Notion tag color styling
 */
export function getTagColorClasses(colorName: string): {
  bg: string;
  text: string;
  border: string;
} {
  const map: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
    orange: { bg: 'bg-orange-50 dark:bg-orange-950/40', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-800' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-950/40', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
    amber: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
    rose: { bg: 'bg-rose-50 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
  };
  return map[colorName] || map.blue;
}

/**
 * Calculates daily progress and completion percentage against a habit's target value.
 */
export function getDailyTargetProgress(
  habit: Habit,
  dateStr: string = getTodayISO()
): {
  currentValue: number;
  targetValue: number;
  targetUnit: string;
  percentage: number;
  isCompleted: boolean;
} {
  const record = habit.history?.[dateStr];
  const targetValue = Math.max(1, habit.targetValue || 1);
  const targetUnit = habit.targetUnit || (habit.targetType === 'time' ? 'min' : 'units');

  let currentValue = 0;
  if (record?.value !== undefined && record?.value !== null) {
    currentValue = record.value;
  } else if (record?.completed) {
    currentValue = targetValue;
  }

  const percentage = Math.round((currentValue / targetValue) * 100);
  const isCompleted = !!record?.completed || percentage >= 100;

  return {
    currentValue,
    targetValue,
    targetUnit,
    percentage,
    isCompleted,
  };
}
