export type Priority = 'High' | 'Medium' | 'Low';

export type TargetType = 'time' | 'count' | 'boolean';

export interface HabitHistoryRecord {
  completed: boolean;
  value?: number; // e.g. minutes or count
  notes?: string;
  timestamp?: number;
}

export interface LearningResource {
  id: string;
  title: string;
  url?: string;
  type: 'Book' | 'Article' | 'Doc' | 'Course' | 'Video' | 'Repo';
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  description: string;
  targetType: TargetType;
  targetValue: number; // e.g., 30 (mins) or 60 (mins) or 1 (check)
  targetUnit: string;  // 'min', 'pages', 'sets', 'session'
  frequency: 'Daily' | '5x/Week' | '4x/Week' | 'Weekly' | 'Custom';
  customDays?: number[]; // 0 for Sun, 1 for Mon, etc.
  priority: Priority;
  tags: string[];
  color: string; // Notion tag color
  history: Record<string, HabitHistoryRecord>; // 'YYYY-MM-DD' -> record
  streak: number;
  longestStreak: number;
  archived?: boolean;
  notesMarkdown?: string;
  codeSnippet?: {
    language: 'python' | 'sql' | 'bash' | 'markdown';
    code: string;
    label?: string;
  };
  resources?: LearningResource[];
  createdAt: string;
}

export interface StudySessionLog {
  id: string;
  habitId: string;
  habitTitle: string;
  durationMinutes: number;
  date: string; // 'YYYY-MM-DD'
  timestamp: number;
  notes?: string;
}

export interface SprintGoal {
  id: string;
  title: string;
  category?: string;
  targetDate: string;
  progressPercent: number;
  status: 'In Progress' | 'Completed' | 'Not Started';
  deliverable: string;
  checklist: { id: string; text: string; done: boolean }[];
}

export interface CurriculumTopic {
  id: string;
  title: string;
  level: 'Foundations' | 'Intermediate' | 'Advanced' | 'Expert';
  skills: string[];
  recommendedHabit: string;
  status: 'Not Started' | 'Learning' | 'Mastered';
  keyAlgorithmsOrTools: string[];
}

export type ViewMode = 'table' | 'matrix' | 'calendar' | 'gym' | 'study-ppl' | 'analytics' | 'sprint' | 'console';

export type NotionCoverStyle = 
  | 'gradient-neural' 
  | 'gradient-matrix' 
  | 'gradient-analytics' 
  | 'gradient-deepspace' 
  | 'gradient-minimal'
  | 'custom';

export interface DistractionRule {
  id: string;
  name: string;
  category: 'youtube' | 'games' | 'instagram' | 'custom';
  domains: string[];
  icon: string;
  enabled: boolean;
  blockedCount: number;
  description: string;
}

export interface DistractionBlockerState {
  isActive: boolean;
  autoBlockDuringTimer: boolean;
  strictMode: boolean;
  tabSwitchGuardian: boolean;
  totalInterceptions: number;
  tabSwitchesDetected: number;
  rules: DistractionRule[];
  lastBlockedDomain?: string;
  lastBlockedTime?: number;
}

export interface GymExercise {
  id: string;
  name: string;
  targetMuscle: string;
  sets: number;
  reps: string;
  restSeconds?: number;
  tips?: string;
  completed?: boolean;
}

export interface GymDaySchedule {
  id: string;
  dayKey: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  dayName: string;
  title: string;
  subtitle: string;
  targetMuscles: string[];
  isRestDay: boolean;
  exercises: GymExercise[];
  notes?: string;
}

export type StudyPPLCategory = 'Push' | 'Pull' | 'Legs' | 'Review';

export interface StudyPPLTask {
  id: string;
  name: string;
  category: 'Push' | 'Pull' | 'Legs';
  subjectOrTopic: string;
  targetMinutes: number;
  completed?: boolean;
  notes?: string;
  actionCues?: string;
}

export interface StudyPPLDaySchedule {
  id: string;
  dayKey: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  dayName: string;
  splitType: StudyPPLCategory;
  title: string; // e.g. "Push Day"
  subtitle: string; // e.g. "Create: Coding, Projects, LeetCode"
  focusAreas: string[];
  isRestDay: boolean;
  tasks: StudyPPLTask[];
  notes?: string;
}

export interface WorkspaceSettings {
  userName: string;
  workspaceTitle: string;
  pageIcon: string;
  coverStyle: NotionCoverStyle;
  customCoverUrl?: string;
  darkMode: boolean;
  autoArchiveInactiveHabits?: boolean;
  autoArchiveDays?: number;
}

export interface HabitReminder {
  id: string;
  habitType: 'reading' | 'gym' | 'custom';
  habitId?: string;
  title: string;
  time: string; // e.g. "08:30" (24h)
  enabled: boolean;
  days: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[];
  message: string;
  onlyIfNotLoggedToday: boolean;
  soundEnabled: boolean;
  lastNotifiedDate?: string;
}

export interface ActiveReminderAlert {
  id: string;
  reminderId: string;
  habitTitle: string;
  habitId?: string;
  habitType: 'reading' | 'gym' | 'custom';
  message: string;
  icon: string;
  timestamp: number;
}

