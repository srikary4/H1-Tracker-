export interface HabitColorOption {
  id: string;
  name: string;
  category: string;
  dotClass: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  bgLight: string;
  borderLeft: string;
}

export const HABIT_COLOR_OPTIONS: HabitColorOption[] = [
  {
    id: 'blue',
    name: 'Blue',
    category: 'Work & Coding',
    dotClass: 'bg-blue-500',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/50',
    badgeText: 'text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-200 dark:border-blue-800',
    bgLight: 'bg-blue-50/40 dark:bg-blue-950/20',
    borderLeft: 'border-l-blue-500',
  },
  {
    id: 'green',
    name: 'Green',
    category: 'Health & Nutrition',
    dotClass: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800',
    bgLight: 'bg-emerald-50/40 dark:bg-emerald-950/20',
    borderLeft: 'border-l-emerald-500',
  },
  {
    id: 'orange',
    name: 'Orange',
    category: 'Gym & Fitness',
    dotClass: 'bg-orange-500',
    badgeBg: 'bg-orange-50 dark:bg-orange-950/50',
    badgeText: 'text-orange-700 dark:text-orange-300',
    badgeBorder: 'border-orange-200 dark:border-orange-800',
    bgLight: 'bg-orange-50/40 dark:bg-orange-950/20',
    borderLeft: 'border-l-orange-500',
  },
  {
    id: 'purple',
    name: 'Purple',
    category: 'Study & Academia',
    dotClass: 'bg-purple-500',
    badgeBg: 'bg-purple-50 dark:bg-purple-950/50',
    badgeText: 'text-purple-700 dark:text-purple-300',
    badgeBorder: 'border-purple-200 dark:border-purple-800',
    bgLight: 'bg-purple-50/40 dark:bg-purple-950/20',
    borderLeft: 'border-l-purple-500',
  },
  {
    id: 'indigo',
    name: 'Indigo',
    category: 'Deep Work & Logic',
    dotClass: 'bg-indigo-500',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    badgeText: 'text-indigo-700 dark:text-indigo-300',
    badgeBorder: 'border-indigo-200 dark:border-indigo-800',
    bgLight: 'bg-indigo-50/40 dark:bg-indigo-950/20',
    borderLeft: 'border-l-indigo-500',
  },
  {
    id: 'amber',
    name: 'Amber',
    category: 'Morning & Energy',
    dotClass: 'bg-amber-500',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/50',
    badgeText: 'text-amber-700 dark:text-amber-300',
    badgeBorder: 'border-amber-200 dark:border-amber-800',
    bgLight: 'bg-amber-50/40 dark:bg-amber-950/20',
    borderLeft: 'border-l-amber-500',
  },
  {
    id: 'rose',
    name: 'Rose',
    category: 'Cardio & High Priority',
    dotClass: 'bg-rose-500',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/50',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-200 dark:border-rose-800',
    bgLight: 'bg-rose-50/40 dark:bg-rose-950/20',
    borderLeft: 'border-l-rose-500',
  },
  {
    id: 'teal',
    name: 'Teal',
    category: 'Hydration & Recovery',
    dotClass: 'bg-teal-500',
    badgeBg: 'bg-teal-50 dark:bg-teal-950/50',
    badgeText: 'text-teal-700 dark:text-teal-300',
    badgeBorder: 'border-teal-200 dark:border-teal-800',
    bgLight: 'bg-teal-50/40 dark:bg-teal-950/20',
    borderLeft: 'border-l-teal-500',
  },
  {
    id: 'cyan',
    name: 'Cyan',
    category: 'Outdoor & Sports',
    dotClass: 'bg-cyan-500',
    badgeBg: 'bg-cyan-50 dark:bg-cyan-950/50',
    badgeText: 'text-cyan-700 dark:text-cyan-300',
    badgeBorder: 'border-cyan-200 dark:border-cyan-800',
    bgLight: 'bg-cyan-50/40 dark:bg-cyan-950/20',
    borderLeft: 'border-l-cyan-500',
  },
  {
    id: 'pink',
    name: 'Pink',
    category: 'Creative & Personal',
    dotClass: 'bg-pink-500',
    badgeBg: 'bg-pink-50 dark:bg-pink-950/50',
    badgeText: 'text-pink-700 dark:text-pink-300',
    badgeBorder: 'border-pink-200 dark:border-pink-800',
    bgLight: 'bg-pink-50/40 dark:bg-pink-950/20',
    borderLeft: 'border-l-pink-500',
  },
  {
    id: 'slate',
    name: 'Slate',
    category: 'Chores & Admin',
    dotClass: 'bg-slate-500',
    badgeBg: 'bg-slate-100 dark:bg-slate-800',
    badgeText: 'text-slate-700 dark:text-slate-300',
    badgeBorder: 'border-slate-200 dark:border-slate-700',
    bgLight: 'bg-slate-100/40 dark:bg-slate-800/20',
    borderLeft: 'border-l-slate-500',
  }
];

export function getHabitColorConfig(colorId?: string): HabitColorOption {
  if (!colorId) return HABIT_COLOR_OPTIONS[0];
  
  // Normalization for synonyms (e.g. 'emerald' -> 'green')
  const clean = colorId.toLowerCase().trim();
  if (clean === 'emerald') return HABIT_COLOR_OPTIONS.find(c => c.id === 'green')!;
  
  const found = HABIT_COLOR_OPTIONS.find(c => c.id === clean);
  return found || HABIT_COLOR_OPTIONS[0];
}
