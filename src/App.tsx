import React, { useState, useEffect, useMemo } from 'react';
import { 
  Habit, 
  SprintGoal, 
  CurriculumTopic, 
  WorkspaceSettings, 
  StudySessionLog, 
  ViewMode,
  GymDaySchedule,
  StudyPPLDaySchedule,
  HabitReminder,
  ActiveReminderAlert
} from './types';
import { 
  loadHabits, 
  saveHabits, 
  loadGymSchedule,
  saveGymSchedule,
  loadStudyPPLSchedule,
  saveStudyPPLSchedule,
  loadSprintGoals, 
  saveSprintGoals, 
  loadCurriculum, 
  saveCurriculum, 
  loadSettings, 
  saveSettings, 
  loadStudyLogs, 
  saveStudyLogs,
  exportWorkspaceJSON,
  importWorkspaceJSON,
  resetWorkspaceToDefaults
} from './utils/storage';
import { 
  loadReminders, 
  saveReminders, 
  triggerNativeNotification, 
  playReminderChime 
} from './utils/notifications';
import { calculateHabitStreak, getWorkspaceStats } from './utils/formulas';
import { getTodayISO } from './utils/dates';
import { Sidebar } from './components/Sidebar';
import { NotionHeader } from './components/NotionHeader';
import { HabitTableView } from './components/HabitTableView';
import { HabitConsoleView } from './components/HabitConsoleView';
import { HabitMatrixView } from './components/HabitMatrixView';
import { HabitCalendarView } from './components/HabitCalendarView';
import { GymTimetableView } from './components/GymTimetableView';
import { StudyPPLView } from './components/StudyPPLView';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { CurriculumRoadmap } from './components/CurriculumRoadmap';
import { SprintGoalTracker } from './components/SprintGoalTracker';
import { FocusTimerModal } from './components/FocusTimerModal';
import { HabitDetailModal } from './components/HabitDetailModal';
import { AddHabitModal } from './components/AddHabitModal';
import { ReminderModal } from './components/ReminderModal';
import { ReminderToast } from './components/ReminderToast';
import { WorkspaceSettingsModal } from './components/WorkspaceSettingsModal';
import { 
  runAutoArchive, 
  archiveHabits, 
  restoreHabits, 
  resetHabitStreaks 
} from './utils/archiveUtils';
import confetti from 'canvas-confetti';

export default function App() {
  // State
  const [habits, setHabits] = useState<Habit[]>(loadHabits);
  const [gymSchedule, setGymSchedule] = useState<GymDaySchedule[]>(loadGymSchedule);
  const [studyPPLSchedule, setStudyPPLSchedule] = useState<StudyPPLDaySchedule[]>(loadStudyPPLSchedule);
  const [sprintGoals, setSprintGoals] = useState<SprintGoal[]>(loadSprintGoals);
  const [curriculum, setCurriculum] = useState<CurriculumTopic[]>(loadCurriculum);
  const [settings, setSettings] = useState<WorkspaceSettings>(loadSettings);
  const [studyLogs, setStudyLogs] = useState<StudySessionLog[]>(loadStudyLogs);
  const [reminders, setReminders] = useState<HabitReminder[]>(loadReminders);

  const [currentView, setCurrentView] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // Modals & Alerts
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTimerModalOpen, setIsTimerModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [timerActiveHabitId, setTimerActiveHabitId] = useState<string | undefined>(undefined);
  const [selectedHabitDetail, setSelectedHabitDetail] = useState<Habit | null>(null);
  const [activeAlerts, setActiveAlerts] = useState<ActiveReminderAlert[]>([]);

  // Auto-Archive Inactive Habits Check
  useEffect(() => {
    if (settings.autoArchiveInactiveHabits) {
      const threshold = settings.autoArchiveDays && settings.autoArchiveDays > 0 ? settings.autoArchiveDays : 30;
      const { updatedHabits, newlyArchivedCount } = runAutoArchive(habits, threshold);
      if (newlyArchivedCount > 0) {
        setHabits(updatedHabits);
      }
    }
  }, [settings.autoArchiveInactiveHabits, settings.autoArchiveDays]);

  // Sync to local storage
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveStudyPPLSchedule(studyPPLSchedule);
  }, [studyPPLSchedule]);

  // Active safeguard: enforce strictly ONE single Gym & Workout habit in state
  useEffect(() => {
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

    const gymHabits = habits.filter(isGymHabit);
    if (gymHabits.length > 1) {
      const mergedHistory: Record<string, any> = {};
      gymHabits.forEach((gh) => {
        if (gh.history) Object.assign(mergedHistory, gh.history);
      });
      const canonicalGym: Habit = {
        ...gymHabits[0],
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
      const nonGym = habits.filter(h => !isGymHabit(h));
      const firstIndex = habits.findIndex(isGymHabit);
      const nextList = [...nonGym];
      nextList.splice(Math.max(0, Math.min(firstIndex, nextList.length)), 0, canonicalGym);
      setHabits(nextList);
    }
  }, [habits]);

  useEffect(() => {
    saveGymSchedule(gymSchedule);
  }, [gymSchedule]);

  useEffect(() => {
    saveSprintGoals(sprintGoals);
  }, [sprintGoals]);

  useEffect(() => {
    saveCurriculum(curriculum);
  }, [curriculum]);

  useEffect(() => {
    saveSettings(settings);
    // Set HTML dark mode class
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => {
    saveStudyLogs(studyLogs);
  }, [studyLogs]);

  useEffect(() => {
    saveReminders(reminders);
  }, [reminders]);

  // Periodic Local Browser Notification & In-App Reminder Engine (checks every 15s)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHours}:${currentMinutes}`;
      const todayISO = getTodayISO();

      const dayKeys: ('Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat')[] = [
        'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
      ];
      const todayDayKey = dayKeys[now.getDay()];

      reminders.forEach((rem) => {
        if (!rem.enabled) return;
        if (!rem.days.includes(todayDayKey as any)) return;
        if (rem.time !== currentTimeStr) return;
        if (rem.lastNotifiedDate === todayISO) return;

        // Smart condition: Only notify if not yet logged today
        if (rem.onlyIfNotLoggedToday) {
          const targetHabit = habits.find((h) => {
            if (rem.habitId && h.id === rem.habitId) return true;
            if (rem.habitType === 'reading' && (h.tags.some(t => t.toLowerCase().includes('reading')) || h.title.toLowerCase().includes('reading'))) return true;
            if (rem.habitType === 'gym' && (h.tags.some(t => t.toLowerCase().includes('gym') || t.toLowerCase().includes('ppl') || t.toLowerCase().includes('workout')) || h.title.toLowerCase().includes('gym') || h.title.toLowerCase().includes('workout'))) return true;
            return false;
          });

          if (targetHabit && targetHabit.history[todayISO]?.completed) {
            return;
          }
        }

        // 1. Mark as notified today
        setReminders((prev) => 
          prev.map((r) => r.id === rem.id ? { ...r, lastNotifiedDate: todayISO } : r)
        );

        // 2. Play sound chime
        if (rem.soundEnabled) {
          playReminderChime();
        }

        // 3. Native browser notification
        triggerNativeNotification(
          rem.title,
          rem.message,
          () => {
            if (rem.habitType === 'gym') {
              setCurrentView('gym');
            } else {
              setCurrentView('table');
            }
          }
        );

        // 4. In-App alert banner
        const newAlert: ActiveReminderAlert = {
          id: `alert-${Date.now()}-${rem.id}`,
          reminderId: rem.id,
          habitTitle: rem.title,
          habitId: rem.habitId,
          habitType: rem.habitType,
          message: rem.message,
          icon: rem.habitType === 'gym' ? '🏋️' : rem.habitType === 'reading' ? '📖' : '🔔',
          timestamp: Date.now(),
        };

        setActiveAlerts((prev) => {
          if (prev.some((a) => a.reminderId === rem.id)) return prev;
          return [newAlert, ...prev];
        });
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 15000);
    return () => clearInterval(interval);
  }, [reminders, habits]);

  // Overall Stats
  const workspaceStats = useMemo(() => {
    return getWorkspaceStats(habits);
  }, [habits]);

  // Filtered Habits
  const searchedHabits = useMemo(() => {
    if (!searchQuery.trim()) return habits;
    const q = searchQuery.toLowerCase();
    return habits.filter((h) => {
      const matchesTitle = h.title.toLowerCase().includes(q);
      const matchesDesc = h.description.toLowerCase().includes(q);
      const matchesTags = h.tags.some((t) => t.toLowerCase().includes(q));
      const matchesPriority = h.priority.toLowerCase().includes(q);
      return matchesTitle || matchesDesc || matchesTags || matchesPriority;
    });
  }, [habits, searchQuery]);

  const filteredHabits = useMemo(() => {
    return searchedHabits.filter((h) => !h.archived);
  }, [searchedHabits]);

  // Archive & Reset Handlers
  const handleArchiveHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, archived: true } : h))
    );
  };

  const handleRestoreHabit = (habitId: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, archived: false } : h))
    );
  };

  const handleBulkArchive = (habitIds: string[]) => {
    setHabits((prev) => archiveHabits(prev, habitIds));
  };

  const handleBulkRestore = (habitIds: string[]) => {
    setHabits((prev) => restoreHabits(prev, habitIds));
  };

  const handleBulkResetStreaks = (habitIds: string[]) => {
    setHabits((prev) => resetHabitStreaks(prev, habitIds));
  };

  const handleResetHabitStreak = (habitId: string) => {
    setHabits((prev) => resetHabitStreaks(prev, [habitId]));
  };

  // Handlers
  const handleToggleDay = (habitId: string, dateStr: string) => {
    setHabits((prev) => {
      const todayStr = getTodayISO();
      let was100Before = false;
      const todayActiveHabits = prev.filter(h => !h.archived);
      const todayCompletedBefore = todayActiveHabits.filter(h => h.history[todayStr]?.completed).length;

      const updated = prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentRecord = h.history[dateStr];
        const isNowCompleted = !currentRecord?.completed;

        const nextHistory = {
          ...h.history,
          [dateStr]: {
            ...currentRecord,
            completed: isNowCompleted,
            value: isNowCompleted ? (currentRecord?.value || h.targetValue) : 0,
            timestamp: Date.now(),
          },
        };

        const nextHabit = { ...h, history: nextHistory };
        const streaks = calculateHabitStreak(nextHabit);
        nextHabit.streak = streaks.current;
        nextHabit.longestStreak = streaks.longest;

        return nextHabit;
      });

      // Confetti Trigger on completion or streak milestone
      if (dateStr === todayStr) {
        const todayCompletedAfter = updated.filter(h => !h.archived && h.history[todayStr]?.completed).length;
        if (todayCompletedAfter > todayCompletedBefore && todayCompletedAfter === todayActiveHabits.length) {
          try {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch (e) {}
        }
      }

      return updated;
    });
  };

  const handleUpdateDailyValue = (habitId: string, dateStr: string, newValue: number) => {
    setHabits((prev) => {
      const todayStr = getTodayISO();
      const updated = prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentRecord = h.history[dateStr];
        const validValue = Math.max(0, newValue);
        const isTargetReached = h.targetValue > 0 ? validValue >= h.targetValue : validValue > 0;

        const nextHistory = {
          ...h.history,
          [dateStr]: {
            ...currentRecord,
            value: validValue,
            completed: isTargetReached,
            timestamp: Date.now(),
          },
        };

        const nextHabit = { ...h, history: nextHistory };
        const streaks = calculateHabitStreak(nextHabit);
        nextHabit.streak = streaks.current;
        nextHabit.longestStreak = streaks.longest;
        return nextHabit;
      });

      if (dateStr === todayStr) {
        const todayActiveHabits = updated.filter((h) => !h.archived);
        const allCompleted = todayActiveHabits.length > 0 && todayActiveHabits.every((h) => h.history[todayStr]?.completed);
        const wasAllCompleted = prev.filter((h) => !h.archived).every((h) => h.history[todayStr]?.completed);
        if (allCompleted && !wasAllCompleted) {
          try {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch (e) {}
        }
      }

      return updated;
    });
  };

  const handleAddHabit = (newHabit: Habit) => {
    setHabits((prev) => [newHabit, ...prev]);
  };

  const handleUpdateHabit = (updated: Habit) => {
    setHabits((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
    if (selectedHabitDetail?.id === updated.id) {
      setSelectedHabitDetail(updated);
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    if (window.confirm('Delete this study habit from database?')) {
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
      if (selectedHabitDetail?.id === habitId) {
        setSelectedHabitDetail(null);
      }
    }
  };

  const handleStartFocus = (habit: Habit) => {
    setTimerActiveHabitId(habit.id);
    setIsTimerModalOpen(true);
  };

  const handleLogStudySession = (logData: Omit<StudySessionLog, 'id' | 'timestamp'>) => {
    const newLog: StudySessionLog = {
      ...logData,
      id: `log-${Date.now()}`,
      timestamp: Date.now(),
    };

    setStudyLogs((prev) => [newLog, ...prev]);

    // Also mark habit as completed for that date and add minutes
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== logData.habitId) return h;
        const currentRec = h.history[logData.date];
        const nextHistory = {
          ...h.history,
          [logData.date]: {
            completed: true,
            value: (currentRec?.value || 0) + logData.durationMinutes,
            notes: logData.notes || currentRec?.notes,
            timestamp: Date.now(),
          },
        };
        const nextHabit = { ...h, history: nextHistory };
        const streaks = calculateHabitStreak(nextHabit);
        nextHabit.streak = streaks.current;
        nextHabit.longestStreak = streaks.longest;
        return nextHabit;
      })
    );
  };

  const handleToggleGoalChecklist = (goalId: string, checkId: string) => {
    setSprintGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const nextList = g.checklist.map((c) => (c.id === checkId ? { ...c, done: !c.done } : c));
        const doneCount = nextList.filter((c) => c.done).length;
        const percent = Math.round((doneCount / nextList.length) * 100);
        return {
          ...g,
          checklist: nextList,
          progressPercent: percent,
          status: percent === 100 ? 'Completed' : 'In Progress',
        };
      })
    );
  };

  const handleAddGoal = (goal: Omit<SprintGoal, 'id' | 'progressPercent'>) => {
    const newGoal: SprintGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
      progressPercent: 0,
    };
    setSprintGoals((prev) => [newGoal, ...prev]);
  };

  const handleDeleteGoal = (goalId: string) => {
    setSprintGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const handleUpdateTopicStatus = (id: string, status: 'Not Started' | 'Learning' | 'Mastered') => {
    setCurriculum((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  const handleLinkHabitFromCurriculum = (habitTitle: string) => {
    setSearchQuery(habitTitle);
    setCurrentView('table');
  };

  const handleQuickLogWorkout = (day: GymDaySchedule) => {
    const todayStr = getTodayISO();
    // Find gym habit or reading habit
    const targetHabit = habits.find(h => 
      h.tags.some(t => t.toLowerCase().includes('gym') || t.toLowerCase().includes('push') || t.toLowerCase().includes('pull') || t.toLowerCase().includes('workout')) ||
      h.title.toLowerCase().includes('gym') ||
      h.title.toLowerCase().includes('push') ||
      h.title.toLowerCase().includes('pull')
    ) || habits[0];

    if (targetHabit) {
      handleToggleDay(targetHabit.id, todayStr);
      
      const log: StudySessionLog = {
        id: `log-${Date.now()}`,
        habitId: targetHabit.id,
        habitTitle: targetHabit.title,
        durationMinutes: 60,
        date: todayStr,
        timestamp: Date.now(),
        notes: `${day.dayName}: ${day.title} (${day.subtitle}) completed.`
      };
      setStudyLogs(prev => [log, ...prev]);

      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleQuickLogStudy = (day: StudyPPLDaySchedule) => {
    const todayStr = getTodayISO();
    // Find matching study habit or create session log
    const targetHabit = habits.find(h => 
      h.tags.some(t => t.toLowerCase().includes('study') || t.toLowerCase().includes('push') || t.toLowerCase().includes('pull') || t.toLowerCase().includes('legs') || t.toLowerCase().includes('coding') || t.toLowerCase().includes('reading')) ||
      h.title.toLowerCase().includes('study') ||
      h.title.toLowerCase().includes('push') ||
      h.title.toLowerCase().includes('pull') ||
      h.title.toLowerCase().includes('legs') ||
      h.title.toLowerCase().includes('read')
    ) || habits[0];

    const plannedMinutes = day.tasks.reduce((sum, t) => sum + (t.targetMinutes || 0), 0) || 60;

    if (targetHabit) {
      handleToggleDay(targetHabit.id, todayStr);
    }

    const log: StudySessionLog = {
      id: `log-${Date.now()}`,
      habitId: targetHabit ? targetHabit.id : 'study-block',
      habitTitle: `${day.splitType} Day (${day.title})`,
      durationMinutes: plannedMinutes,
      date: todayStr,
      timestamp: Date.now(),
      notes: `Completed ${day.dayName} Study PPL split: ${day.focusAreas.join(', ')}`
    };
    setStudyLogs(prev => [log, ...prev]);

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  const handleAddPresetHabit = (
    title: string, 
    icon: string, 
    desc: string, 
    targetType: 'time' | 'count' | 'boolean', 
    targetValue: number, 
    targetUnit: string
  ) => {
    // If it's a gym or weights habit and a gym habit already exists, do not duplicate
    const isGymLike = title.toLowerCase().includes('lift weight') || 
                      title.toLowerCase().includes('gym') || 
                      title.toLowerCase().includes('workout');
    if (isGymLike && habits.some(h => 
      h.id === 'habit-gym-ppl' || 
      h.title.toLowerCase().includes('gym') || 
      h.title.toLowerCase().includes('workout')
    )) {
      return;
    }

    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      title,
      icon,
      description: desc,
      targetType,
      targetValue,
      targetUnit,
      frequency: 'Daily',
      priority: 'Medium',
      tags: ['Life Habits', 'Health'],
      color: 'emerald',
      history: {},
      streak: 0,
      longestStreak: 0,
      createdAt: getTodayISO()
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const handleTestNotification = (reminder: HabitReminder) => {
    if (reminder.soundEnabled) {
      playReminderChime();
    }
    triggerNativeNotification(
      `🔔 ${reminder.title}`,
      reminder.message,
      () => {
        if (reminder.habitType === 'gym') {
          setCurrentView('gym');
        } else {
          setCurrentView('table');
        }
      }
    );

    const testAlert: ActiveReminderAlert = {
      id: `alert-test-${Date.now()}`,
      reminderId: reminder.id,
      habitTitle: reminder.title,
      habitId: reminder.habitId,
      habitType: reminder.habitType,
      message: reminder.message,
      icon: reminder.habitType === 'gym' ? '🏋️' : reminder.habitType === 'reading' ? '📖' : '🔔',
      timestamp: Date.now(),
    };
    setActiveAlerts((prev) => [testAlert, ...prev]);
  };

  const handleQuickLogFromToast = (alert: ActiveReminderAlert) => {
    const todayStr = getTodayISO();
    const targetHabit = habits.find((h) => {
      if (alert.habitId && h.id === alert.habitId) return true;
      if (alert.habitType === 'gym' && (h.tags.some(t => t.toLowerCase().includes('gym') || t.toLowerCase().includes('workout') || t.toLowerCase().includes('ppl')) || h.title.toLowerCase().includes('gym') || h.title.toLowerCase().includes('workout'))) return true;
      if (alert.habitType === 'reading' && (h.tags.some(t => t.toLowerCase().includes('reading')) || h.title.toLowerCase().includes('reading'))) return true;
      return false;
    }) || habits[0];

    if (targetHabit) {
      handleToggleDay(targetHabit.id, todayStr);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }

    setActiveAlerts((prev) => prev.filter((a) => a.id !== alert.id));
  };

  const handleSnoozeToast = (alert: ActiveReminderAlert, minutes: number) => {
    setActiveAlerts((prev) => prev.filter((a) => a.id !== alert.id));
    setTimeout(() => {
      setActiveAlerts((prev) => [
        {
          ...alert,
          id: `alert-snooze-${Date.now()}`,
          message: `(Snoozed) ${alert.message}`
        },
        ...prev
      ]);
      playReminderChime();
    }, minutes * 60 * 1000);
  };

  const handleExport = () => {
    const jsonStr = exportWorkspaceJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notion-ml-analytics-workspace-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const success = importWorkspaceJSON(content);
          if (success) {
            setHabits(loadHabits());
            setGymSchedule(loadGymSchedule());
            setSprintGoals(loadSprintGoals());
            setCurriculum(loadCurriculum());
            setSettings(loadSettings());
            setStudyLogs(loadStudyLogs());
            alert('Workspace imported successfully!');
          } else {
            alert('Invalid workspace backup JSON.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleReset = () => {
    if (window.confirm('Reset all habits, gym schedule, curriculum, and goals back to the default master template?')) {
      resetWorkspaceToDefaults();
      setHabits(loadHabits());
      setGymSchedule(loadGymSchedule());
      setSprintGoals(loadSprintGoals());
      setCurriculum(loadCurriculum());
      setSettings(loadSettings());
      setStudyLogs(loadStudyLogs());
    }
  };

  return (
    <div className={`min-h-screen w-full flex bg-[#ffffff] dark:bg-[#191919] text-stone-900 dark:text-stone-100 font-sans antialiased ${settings.darkMode ? 'dark' : ''}`}>
      {/* Notion Collapsible Sidebar */}
      <Sidebar
        currentView={currentView}
        onSelectView={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenTimerModal={() => {
          setTimerActiveHabitId(habits[0]?.id);
          setIsTimerModalOpen(true);
        }}
        onOpenReminderModal={() => setIsReminderModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onExport={handleExport}
        onImport={handleImport}
        onReset={handleReset}
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings((prev) => ({ ...prev, ...newSettings }))}
        stats={workspaceStats}
      />

      {/* Main Workspace Stage */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto overflow-x-hidden">
        {/* Notion Header Banner & View Toolbar */}
        <NotionHeader
          settings={settings}
          onUpdateSettings={(newSettings) => setSettings((prev) => ({ ...prev, ...newSettings }))}
          currentView={currentView}
          onSelectView={setCurrentView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onOpenReminderModal={() => setIsReminderModalOpen(true)}
          activeReminderCount={reminders.filter(r => r.enabled).length}
        />

        {/* View Content Area */}
        <div className="max-w-7xl w-full mx-auto p-4 sm:p-8 flex-1">
          {currentView === 'table' && (
            <HabitTableView
              habits={searchedHabits}
              onToggleDay={handleToggleDay}
              onOpenHabitDetail={(h) => setSelectedHabitDetail(h)}
              onOpenQuickAdd={() => setIsAddModalOpen(true)}
              onDeleteHabit={handleDeleteHabit}
              onStartFocusHabit={handleStartFocus}
              onArchiveHabit={handleArchiveHabit}
              onRestoreHabit={handleRestoreHabit}
              onBulkArchive={handleBulkArchive}
              onBulkRestore={handleBulkRestore}
              onBulkResetStreaks={handleBulkResetStreaks}
              onResetHabitStreak={handleResetHabitStreak}
              onOpenWorkspaceSettings={() => setIsSettingsModalOpen(true)}
              autoArchiveEnabled={settings.autoArchiveInactiveHabits}
              autoArchiveDays={settings.autoArchiveDays}
              onNavigateToGym={() => setCurrentView('gym')}
              onNavigateToStudyPPL={() => setCurrentView('study-ppl')}
              onUpdateDailyValue={handleUpdateDailyValue}
            />
          )}

          {currentView === 'console' && (
            <HabitConsoleView
              habits={filteredHabits}
              onUpdateDailyValue={handleUpdateDailyValue}
              onToggleDay={handleToggleDay}
              onDeleteHabit={handleDeleteHabit}
              onAddHabit={handleAddHabit}
              reminders={reminders}
              onUpdateReminders={setReminders}
              onNavigateToGym={() => setCurrentView('gym')}
              onTestNotification={(title, message) => {
                triggerNativeNotification(title, message);
                playReminderChime();
              }}
            />
          )}

          {currentView === 'study-ppl' && (
            <StudyPPLView
              schedule={studyPPLSchedule}
              habits={habits}
              onUpdateSchedule={setStudyPPLSchedule}
              onOpenTimerModal={(habitId) => {
                setTimerActiveHabitId(habitId || habits[0]?.id);
                setIsTimerModalOpen(true);
              }}
              onQuickLogStudy={handleQuickLogStudy}
            />
          )}

          {currentView === 'gym' && (
            <GymTimetableView
              schedule={gymSchedule}
              habits={habits}
              onUpdateSchedule={setGymSchedule}
              onOpenTimerModal={(habitId) => {
                setTimerActiveHabitId(habitId || habits[0]?.id);
                setIsTimerModalOpen(true);
              }}
              onQuickLogWorkout={handleQuickLogWorkout}
              onAddPresetHabit={handleAddPresetHabit}
            />
          )}

          {currentView === 'matrix' && (
            <HabitMatrixView
              habits={filteredHabits}
              onToggleDay={handleToggleDay}
              onOpenHabitDetail={(h) => setSelectedHabitDetail(h)}
              onOpenQuickAdd={() => setIsAddModalOpen(true)}
            />
          )}

          {currentView === 'calendar' && (
            <HabitCalendarView
              habits={filteredHabits}
              onToggleDay={handleToggleDay}
              onOpenHabitDetail={(h) => setSelectedHabitDetail(h)}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsDashboard
              habits={habits}
              studyLogs={studyLogs}
              stats={workspaceStats}
            />
          )}

          {currentView === 'curriculum' && (
            <CurriculumRoadmap
              curriculum={curriculum}
              onUpdateTopicStatus={handleUpdateTopicStatus}
              onLinkHabit={handleLinkHabitFromCurriculum}
            />
          )}

          {currentView === 'sprint' && (
            <SprintGoalTracker
              goals={sprintGoals}
              onToggleGoalChecklist={handleToggleGoalChecklist}
              onAddGoal={handleAddGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          )}
        </div>
      </main>

      {/* Focus Timer Pomodoro Modal */}
      <FocusTimerModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        habits={habits}
        activeHabitId={timerActiveHabitId}
        onLogStudySession={handleLogStudySession}
      />

      {/* Full Notion Habit Page Modal */}
      <HabitDetailModal
        habit={selectedHabitDetail}
        isOpen={!!selectedHabitDetail}
        onClose={() => setSelectedHabitDetail(null)}
        onUpdateHabit={handleUpdateHabit}
      />

      {/* Add Habit Modal */}
      <AddHabitModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddHabit={handleAddHabit}
      />

      {/* Habit Reminders Modal */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        reminders={reminders}
        onUpdateReminders={(updated) => setReminders(updated)}
        habits={habits}
        onTestNotification={handleTestNotification}
      />

      {/* Workspace Settings & Maintenance Modal */}
      <WorkspaceSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings((prev) => ({ ...prev, ...newSettings }))}
        habits={habits}
        onUpdateHabits={setHabits}
        onResetWorkspace={handleReset}
      />

      {/* Active In-App Reminder Alerts */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 pointer-events-auto">
        {activeAlerts.map((alert) => (
          <ReminderToast
            key={alert.id}
            alert={alert}
            onDismiss={(id) => setActiveAlerts((prev) => prev.filter((a) => a.id !== id))}
            onSnooze={handleSnoozeToast}
            onQuickLog={handleQuickLogFromToast}
            onNavigateToView={(view) => {
              setCurrentView(view);
            }}
          />
        ))}
      </div>
    </div>
  );
}
