import { Habit, SprintGoal, CurriculumTopic, WorkspaceSettings, StudySessionLog, DistractionBlockerState, GymDaySchedule, StudyPPLDaySchedule } from '../types';
import { 
  INITIAL_HABITS, 
  INITIAL_SPRINT_GOALS, 
  INITIAL_CURRICULUM_TOPICS, 
  INITIAL_SETTINGS, 
  INITIAL_STUDY_LOGS,
  INITIAL_BLOCKER_STATE,
  INITIAL_GYM_SCHEDULE,
  INITIAL_STUDY_PPL_SCHEDULE
} from '../data/defaultData';

const HABITS_KEY = 'notion_habits_v2';
const GOALS_KEY = 'notion_goals_v2';
const CURRICULUM_KEY = 'notion_curriculum_v2';
const SETTINGS_KEY = 'notion_settings_v2';
const LOGS_KEY = 'notion_logs_v2';
const BLOCKER_KEY = 'notion_distraction_blocker_v2';
const GYM_KEY = 'notion_gym_schedule_v2';
const STUDY_PPL_KEY = 'notion_study_ppl_schedule_v2';

export function loadStudyPPLSchedule(): StudyPPLDaySchedule[] {
  try {
    const raw = localStorage.getItem(STUDY_PPL_KEY);
    if (!raw) return INITIAL_STUDY_PPL_SCHEDULE;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_STUDY_PPL_SCHEDULE;
    return parsed;
  } catch (e) {
    return INITIAL_STUDY_PPL_SCHEDULE;
  }
}

export function saveStudyPPLSchedule(schedule: StudyPPLDaySchedule[]): void {
  try {
    localStorage.setItem(STUDY_PPL_KEY, JSON.stringify(schedule));
  } catch (e) {
    console.error('Failed to save study PPL schedule', e);
  }
}

export function loadGymSchedule(): GymDaySchedule[] {
  try {
    const raw = localStorage.getItem(GYM_KEY);
    if (!raw) return INITIAL_GYM_SCHEDULE;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_GYM_SCHEDULE;

    // Check if Wednesday or Saturday are not rest days, update them to match the new Wed/Sat rest split
    const wed = parsed.find(d => d.dayKey === 'Wed' || d.id === 'gym-wed');
    const sat = parsed.find(d => d.dayKey === 'Sat' || d.id === 'gym-sat');
    if ((wed && !wed.isRestDay) || (sat && !sat.isRestDay)) {
      // Map user custom additions or apply the rest day template to Wed & Sat
      const updated = parsed.map((d: GymDaySchedule) => {
        if (d.dayKey === 'Wed' || d.id === 'gym-wed') {
          return INITIAL_GYM_SCHEDULE.find(g => g.dayKey === 'Wed') || {
            ...d,
            title: 'Rest & Active Recovery',
            subtitle: 'Mid-Week Rest, Mobility & Light Walk',
            targetMuscles: ['CNS Recovery', 'Joint Mobility', 'Hydration'],
            isRestDay: true,
          };
        }
        if (d.dayKey === 'Thu' || d.id === 'gym-thu') {
          return INITIAL_GYM_SCHEDULE.find(g => g.dayKey === 'Thu') || d;
        }
        if (d.dayKey === 'Fri' || d.id === 'gym-fri') {
          return INITIAL_GYM_SCHEDULE.find(g => g.dayKey === 'Fri') || d;
        }
        if (d.dayKey === 'Sat' || d.id === 'gym-sat') {
          return INITIAL_GYM_SCHEDULE.find(g => g.dayKey === 'Sat') || {
            ...d,
            title: 'Rest & Active Recovery',
            subtitle: 'Weekend Rest, Sunlight & Foam Rolling',
            targetMuscles: ['Full Body Recovery', 'Joint Decompression', 'Mental Recharge'],
            isRestDay: true,
          };
        }
        return d;
      });
      saveGymSchedule(updated);
      return updated;
    }

    return parsed;
  } catch (e) {
    return INITIAL_GYM_SCHEDULE;
  }
}

export function saveGymSchedule(schedule: GymDaySchedule[]): void {
  try {
    localStorage.setItem(GYM_KEY, JSON.stringify(schedule));
  } catch (e) {
    console.error('Failed to save gym schedule', e);
  }
}


export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(HABITS_KEY);
    if (!raw) return INITIAL_HABITS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_HABITS;
    // If older schema had ML paper habits, migrate to reading and gym
    if (parsed.some((h: any) => h.id === 'habit-ml-paper')) {
      saveHabits(INITIAL_HABITS);
      return INITIAL_HABITS;
    }

    // Deduplicate any duplicate gym habits so there is STRICTLY ONLY ONE Gym habit
    const isGymHabit = (h: Habit) => {
      const title = (h.title || '').toLowerCase();
      const tags = (h.tags || []).map(t => t.toLowerCase());
      const id = (h.id || '').toLowerCase();
      return (
        id === 'habit-gym-ppl' ||
        id === 'habit-gym' ||
        id.includes('gym') ||
        id.includes('workout') ||
        title.includes('gym') ||
        title.includes('workout') ||
        title.includes('ppl') ||
        title.includes('lift weight') ||
        tags.includes('gym') ||
        tags.includes('ppl split')
      );
    };

    // Filter out pruned/removed habits as requested to prevent cognitive overload
    const prunedIds = new Set([
      'habit-sem5-sunlight-no-screen',
      'habit-walk-sun',
      'habit-screen-limit',
      'habit-sem5-notes-pdf',
      'habit-sem5-no-tutorial-hell',
      'habit-sem5-clean-desk',
      'habit-phone-am',
      'habit-phone-study',
      'habit-phone-night',
      'habit-sem5-play-daily',
      'habit-sem5-talk-seniors',
      'habit-sem5-makerspace',
      'habit-protein',
      'habit-reading',
    ]);
    let cleanedList: Habit[] = parsed.filter(h => !prunedIds.has(h.id));

    // If any items were pruned from stored data, persist the cleaner list immediately
    if (cleanedList.length !== parsed.length) {
      saveHabits(cleanedList);
    }

    // Update 2-Hour Deep Work title/description if present in existing storage
    cleanedList = cleanedList.map(h => {
      if (h.id === 'habit-sem5-deepwork') {
        const canonical = INITIAL_HABITS.find(init => init.id === 'habit-sem5-deepwork');
        if (canonical) {
          return {
            ...h,
            title: canonical.title,
            description: canonical.description,
            notesMarkdown: canonical.notesMarkdown,
            tags: canonical.tags,
          };
        }
      }
      return h;
    });

    const gymHabits = cleanedList.filter(isGymHabit);

    if (gymHabits.length > 1) {
      // Find base habit or use standard INITIAL_HABITS gym habit
      const baseGym = INITIAL_HABITS.find(h => h.id === 'habit-gym-ppl') || gymHabits[0];
      const mergedHistory: Record<string, any> = {};

      // Merge history from all duplicate gym habits so user logs are preserved
      gymHabits.forEach((gh) => {
        if (gh.history) {
          Object.assign(mergedHistory, gh.history);
        }
      });

      const singleUnifiedGym: Habit = {
        ...baseGym,
        id: 'habit-gym-ppl',
        title: 'Gym & Workout (Push/Pull/Legs)',
        icon: '🏋️',
        description: 'Resistance training schedule: Mon Push, Tue Pull, Wed Rest, Thu Legs, Fri Upper Pump, Sat & Sun Rest.',
        targetType: 'time',
        targetValue: 60,
        targetUnit: 'min',
        tags: ['Gym', 'PPL Split', 'Strength', 'Hypertrophy'],
        color: 'orange',
        priority: 'High',
        history: mergedHistory
      };

      // Keep all non-gym habits and inject the single unified gym habit
      const nonGymHabits = cleanedList.filter(h => !isGymHabit(h));
      const firstGymIndex = cleanedList.findIndex(isGymHabit);
      cleanedList = [...nonGymHabits];
      cleanedList.splice(Math.max(0, Math.min(firstGymIndex, cleanedList.length)), 0, singleUnifiedGym);
      saveHabits(cleanedList);
    }

    // Seamlessly merge any new core defaults (e.g. phone detox habits) if not yet in user's list
    const existingIds = new Set(cleanedList.map((h: any) => h.id));
    const missing = INITIAL_HABITS.filter((h) => !existingIds.has(h.id) && !(isGymHabit(h) && cleanedList.some(isGymHabit)));
    if (missing.length > 0) {
      const merged = [...cleanedList, ...missing];
      saveHabits(merged);
      return merged;
    }
    return cleanedList;
  } catch (e) {
    console.error('Failed to load habits from localStorage', e);
    return INITIAL_HABITS;
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  } catch (e) {
    console.error('Failed to save habits to localStorage', e);
  }
}

export function loadSprintGoals(): SprintGoal[] {
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    if (!raw) return INITIAL_SPRINT_GOALS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_SPRINT_GOALS;
    // Merge any missing goals
    const existingIds = new Set(parsed.map((g: any) => g.id));
    const missing = INITIAL_SPRINT_GOALS.filter((g) => !existingIds.has(g.id));
    if (missing.length > 0) {
      const merged = [...parsed, ...missing];
      saveSprintGoals(merged);
      return merged;
    }
    return parsed;
  } catch (e) {
    return INITIAL_SPRINT_GOALS;
  }
}

export function saveSprintGoals(goals: SprintGoal[]): void {
  try {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
  } catch (e) {
    console.error('Failed to save sprint goals', e);
  }
}

export function loadCurriculum(): CurriculumTopic[] {
  try {
    const raw = localStorage.getItem(CURRICULUM_KEY);
    if (!raw) return INITIAL_CURRICULUM_TOPICS;
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_CURRICULUM_TOPICS;
  }
}

export function saveCurriculum(curriculum: CurriculumTopic[]): void {
  try {
    localStorage.setItem(CURRICULUM_KEY, JSON.stringify(curriculum));
  } catch (e) {
    console.error('Failed to save curriculum', e);
  }
}

export function loadSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return INITIAL_SETTINGS;
    return { ...INITIAL_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    return INITIAL_SETTINGS;
  }
}

export function saveSettings(settings: WorkspaceSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function loadStudyLogs(): StudySessionLog[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (!raw) return INITIAL_STUDY_LOGS;
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_STUDY_LOGS;
  }
}

export function saveStudyLogs(logs: StudySessionLog[]): void {
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save study logs', e);
  }
}

export function loadDistractionBlocker(): DistractionBlockerState {
  try {
    const raw = localStorage.getItem(BLOCKER_KEY);
    if (!raw) return INITIAL_BLOCKER_STATE;
    const parsed = JSON.parse(raw);
    return { ...INITIAL_BLOCKER_STATE, ...parsed };
  } catch (e) {
    return INITIAL_BLOCKER_STATE;
  }
}

export function saveDistractionBlocker(state: DistractionBlockerState): void {
  try {
    localStorage.setItem(BLOCKER_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save distraction blocker', e);
  }
}

export function exportWorkspaceJSON(): string {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    habits: loadHabits(),
    gymSchedule: loadGymSchedule(),
    studyPPLSchedule: loadStudyPPLSchedule(),
    goals: loadSprintGoals(),
    curriculum: loadCurriculum(),
    settings: loadSettings(),
    studyLogs: loadStudyLogs(),
    distractionBlocker: loadDistractionBlocker()
  };
  return JSON.stringify(data, null, 2);
}

export function importWorkspaceJSON(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.habits && Array.isArray(data.habits)) {
      saveHabits(data.habits);
    }
    if (data.gymSchedule && Array.isArray(data.gymSchedule)) {
      saveGymSchedule(data.gymSchedule);
    }
    if (data.studyPPLSchedule && Array.isArray(data.studyPPLSchedule)) {
      saveStudyPPLSchedule(data.studyPPLSchedule);
    }
    if (data.goals && Array.isArray(data.goals)) {
      saveSprintGoals(data.goals);
    }
    if (data.curriculum && Array.isArray(data.curriculum)) {
      saveCurriculum(data.curriculum);
    }
    if (data.settings) {
      saveSettings(data.settings);
    }
    if (data.studyLogs && Array.isArray(data.studyLogs)) {
      saveStudyLogs(data.studyLogs);
    }
    if (data.distractionBlocker) {
      saveDistractionBlocker(data.distractionBlocker);
    }
    return true;
  } catch (e) {
    console.error('Failed to parse and import JSON', e);
    return false;
  }
}

export function resetWorkspaceToDefaults(): void {
  saveHabits(INITIAL_HABITS);
  saveGymSchedule(INITIAL_GYM_SCHEDULE);
  saveStudyPPLSchedule(INITIAL_STUDY_PPL_SCHEDULE);
  saveSprintGoals(INITIAL_SPRINT_GOALS);
  saveCurriculum(INITIAL_CURRICULUM_TOPICS);
  saveSettings(INITIAL_SETTINGS);
  saveStudyLogs(INITIAL_STUDY_LOGS);
  saveDistractionBlocker(INITIAL_BLOCKER_STATE);
}
