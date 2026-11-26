import { Habit } from '../types';
import { getTodayISO, parseDateISO } from './dates';

/**
 * Finds the latest date on which a habit had any logged activity (completed or non-zero value).
 * Falls back to createdAt or today's date if no history exists.
 */
export function getHabitLastActiveDate(habit: Habit): string {
  let latestDate: string | null = null;
  if (habit.history && typeof habit.history === 'object') {
    for (const [dateStr, record] of Object.entries(habit.history)) {
      if (record && (record.completed || (record.value && record.value > 0))) {
        if (!latestDate || dateStr > latestDate) {
          latestDate = dateStr;
        }
      }
    }
  }
  return latestDate || habit.createdAt || getTodayISO();
}

/**
 * Computes the number of elapsed days since the habit's last activity.
 */
export function getDaysSinceLastActive(habit: Habit, referenceDateStr: string = getTodayISO()): number {
  try {
    const lastActiveStr = getHabitLastActiveDate(habit);
    const lastActive = parseDateISO(lastActiveStr);
    const refDate = parseDateISO(referenceDateStr);
    const diffTime = refDate.getTime() - lastActive.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  } catch (e) {
    return 0;
  }
}

/**
 * Checks if a habit has had no logged activity for more than the specified day threshold.
 */
export function isHabitInactiveForDays(habit: Habit, daysThreshold: number = 30): boolean {
  return getDaysSinceLastActive(habit) > daysThreshold;
}

/**
 * Scans unarchived habits and auto-archives any that have been inactive for more than daysThreshold days.
 */
export function runAutoArchive(
  habits: Habit[],
  daysThreshold: number = 30
): {
  updatedHabits: Habit[];
  newlyArchivedCount: number;
  newlyArchivedHabits: Habit[];
} {
  let newlyArchivedCount = 0;
  const newlyArchivedHabits: Habit[] = [];

  const updatedHabits = habits.map((h) => {
    if (!h.archived && isHabitInactiveForDays(h, daysThreshold)) {
      newlyArchivedCount++;
      newlyArchivedHabits.push(h);
      return { ...h, archived: true };
    }
    return h;
  });

  return {
    updatedHabits,
    newlyArchivedCount,
    newlyArchivedHabits,
  };
}

/**
 * Resets streaks and history records for the provided habits (or all if no IDs given).
 */
export function resetHabitStreaks(habits: Habit[], habitIds?: string[]): Habit[] {
  const targetSet = habitIds ? new Set(habitIds) : null;
  return habits.map((h) => {
    if (!targetSet || targetSet.has(h.id)) {
      return {
        ...h,
        streak: 0,
        longestStreak: 0,
        history: {},
      };
    }
    return h;
  });
}

/**
 * Archives specific habits by ID.
 */
export function archiveHabits(habits: Habit[], habitIds: string[]): Habit[] {
  const targetSet = new Set(habitIds);
  return habits.map((h) => {
    if (targetSet.has(h.id)) {
      return { ...h, archived: true };
    }
    return h;
  });
}

/**
 * Restores (unarchives) specific habits by ID.
 */
export function restoreHabits(habits: Habit[], habitIds: string[]): Habit[] {
  const targetSet = new Set(habitIds);
  return habits.map((h) => {
    if (targetSet.has(h.id)) {
      return { ...h, archived: false };
    }
    return h;
  });
}

/**
 * Restores all currently archived habits.
 */
export function restoreAllHabits(habits: Habit[]): Habit[] {
  return habits.map((h) => ({ ...h, archived: false }));
}
