import { HabitReminder, ActiveReminderAlert, Habit } from '../types';
import { getTodayISO } from './dates';

export const INITIAL_REMINDERS: HabitReminder[] = [
  {
    id: 'rem-deepwork',
    habitType: 'custom',
    habitId: 'habit-sem5-deepwork',
    title: '2-Hour Deep Work Session',
    time: '09:00',
    enabled: true,
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    message: 'Time for your 2-Hour Deep Work session! Phone outside room, pure coding and projects.',
    onlyIfNotLoggedToday: true,
    soundEnabled: true,
  },
  {
    id: 'rem-gym',
    habitType: 'gym',
    habitId: 'habit-gym-ppl',
    title: 'Gym & Workout Session',
    time: '17:30',
    enabled: true,
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    message: "Time for today's gym workout! Check your Push/Pull/Legs timetable and log your session.",
    onlyIfNotLoggedToday: true,
    soundEnabled: true,
  }
];

const REMINDERS_STORAGE_KEY = 'notion_habit_reminders_v1';

export function loadReminders(): HabitReminder[] {
  try {
    const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return INITIAL_REMINDERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_REMINDERS;
    return parsed;
  } catch (e) {
    console.error('Failed to load reminders', e);
    return INITIAL_REMINDERS;
  }
}

export function saveReminders(reminders: HabitReminder[]): void {
  try {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  } catch (e) {
    console.error('Failed to save reminders', e);
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (e) {
    console.warn('Browser notification permission request error (e.g. inside iframe or policy):', e);
    return Notification.permission;
  }
}

/**
 * Clean gentle dual-tone chime using Web Audio API
 */
export function playReminderChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // First tone (E5 ~ 659.25Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
    gain1.gain.setValueAtTime(0.2, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.4);

    // Second tone (A5 ~ 880Hz) slightly delayed
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
    gain2.gain.setValueAtTime(0.25, ctx.currentTime + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.15);
    osc2.stop(ctx.currentTime + 0.7);
  } catch (e) {
    // Audio context may be restricted before user gesture
  }
}

/**
 * Safely send a browser notification
 */
export function triggerNativeNotification(
  title: string, 
  body: string, 
  onNotificationClick?: () => void
): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') {
    try {
      const notif = new Notification(title, {
        body,
        icon: 'https://cdn-icons-png.flaticon.com/512/2921/2921222.png',
        badge: 'https://cdn-icons-png.flaticon.com/512/2921/2921222.png',
        tag: `habit-reminder-${Date.now()}`,
      });

      if (onNotificationClick) {
        notif.onclick = () => {
          window.focus();
          onNotificationClick();
          notif.close();
        };
      }
      return true;
    } catch (e) {
      console.warn('Native notification failed:', e);
      return false;
    }
  }
  return false;
}

/**
 * Format 24h "HH:MM" to "h:mm A" for user display
 */
export function formatTimeDisplay(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hourStr, minuteStr] = time24.split(':');
  let hour = parseInt(hourStr, 10);
  const minute = minuteStr.padStart(2, '0');
  if (isNaN(hour)) return time24;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${ampm}`;
}
