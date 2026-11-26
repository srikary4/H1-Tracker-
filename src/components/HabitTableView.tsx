import React, { useState } from 'react';
import { 
  Plus, 
  Flame, 
  FileCode, 
  ExternalLink, 
  Trash2, 
  Check, 
  Play, 
  Sparkles, 
  Dumbbell, 
  GraduationCap, 
  FileText, 
  StickyNote,
  Archive,
  RotateCcw,
  SlidersHorizontal,
  Inbox,
  ArrowUpRight,
  AlertCircle,
  X
} from 'lucide-react';
import { Habit } from '../types';
import { getCurrentWeekDays, getTodayISO } from '../utils/dates';
import { getWeeklyCompletion, getPriorityColorClasses } from '../utils/formulas';
import { getDaysSinceLastActive, isHabitInactiveForDays } from '../utils/archiveUtils';
import { DailyTargetProgressBar } from './DailyTargetProgressBar';

interface HabitTableViewProps {
  habits: Habit[];
  onToggleDay: (habitId: string, dateStr: string) => void;
  onOpenHabitDetail: (habit: Habit) => void;
  onOpenQuickAdd: () => void;
  onDeleteHabit: (habitId: string) => void;
  onStartFocusHabit: (habit: Habit) => void;
  onArchiveHabit?: (habitId: string) => void;
  onRestoreHabit?: (habitId: string) => void;
  onBulkArchive?: (habitIds: string[]) => void;
  onBulkRestore?: (habitIds: string[]) => void;
  onBulkResetStreaks?: (habitIds: string[]) => void;
  onResetHabitStreak?: (habitId: string) => void;
  onOpenWorkspaceSettings?: () => void;
  autoArchiveEnabled?: boolean;
  autoArchiveDays?: number;
  onNavigateToGym?: () => void;
  onNavigateToStudyPPL?: () => void;
  onUpdateDailyValue?: (habitId: string, dateStr: string, value: number) => void;
}

export const HabitTableView: React.FC<HabitTableViewProps> = ({
  habits,
  onToggleDay,
  onOpenHabitDetail,
  onOpenQuickAdd,
  onDeleteHabit,
  onStartFocusHabit,
  onArchiveHabit,
  onRestoreHabit,
  onBulkArchive,
  onBulkRestore,
  onBulkResetStreaks,
  onResetHabitStreak,
  onOpenWorkspaceSettings,
  autoArchiveEnabled = false,
  autoArchiveDays = 30,
  onNavigateToGym,
  onNavigateToStudyPPL,
  onUpdateDailyValue,
}) => {
  const [filterCategory, setFilterCategory] = useState<'active' | 'archived' | 'study' | 'fitness'>('active');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const weekDays = getCurrentWeekDays();
  const todayStr = getTodayISO();

  const activeHabits = habits.filter((h) => !h.archived);
  const archivedHabits = habits.filter((h) => h.archived);

  // Compute displayed habits based on filterCategory
  const displayHabits = habits.filter((h) => {
    if (filterCategory === 'active') {
      return !h.archived;
    }
    if (filterCategory === 'archived') {
      return !!h.archived;
    }
    if (filterCategory === 'study') {
      if (h.archived) return false;
      return (
        h.tags.some((t) => {
          const s = t.toLowerCase();
          return s.includes('study') || s.includes('reading') || s.includes('dsa') || s.includes('iot') || s.includes('code');
        }) ||
        h.title.toLowerCase().includes('read') ||
        h.title.toLowerCase().includes('study')
      );
    }
    if (filterCategory === 'fitness') {
      if (h.archived) return false;
      return (
        h.tags.some((t) => {
          const s = t.toLowerCase();
          return s.includes('gym') || s.includes('workout') || s.includes('health') || s.includes('sports') || s.includes('walk');
        }) ||
        h.title.toLowerCase().includes('gym') ||
        h.title.toLowerCase().includes('workout')
      );
    }
    return !h.archived;
  });

  // Multi-select handlers
  const handleToggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const isAllDisplaySelected = displayHabits.length > 0 && displayHabits.every((h) => selectedIds.has(h.id));

  const handleToggleSelectAll = () => {
    if (isAllDisplaySelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayHabits.map((h) => h.id)));
    }
  };

  const handleDeselectAll = () => {
    setSelectedIds(new Set());
  };

  const handleBulkArchiveClick = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    if (onBulkArchive) {
      onBulkArchive(ids);
    } else if (onArchiveHabit) {
      ids.forEach((id) => onArchiveHabit(id));
    }
    setSelectedIds(new Set());
  };

  const handleBulkRestoreClick = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    if (onBulkRestore) {
      onBulkRestore(ids);
    } else if (onRestoreHabit) {
      ids.forEach((id) => onRestoreHabit(id));
    }
    setSelectedIds(new Set());
  };

  const handleBulkResetClick = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    if (window.confirm(`Reset streaks and completion logs for ${ids.length} selected habits?`)) {
      if (onBulkResetStreaks) {
        onBulkResetStreaks(ids);
      } else if (onResetHabitStreak) {
        ids.forEach((id) => onResetHabitStreak(id));
      }
      setSelectedIds(new Set());
    }
  };

  const handleBulkDeleteClick = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    if (window.confirm(`Delete ${ids.length} selected habits? This cannot be undone.`)) {
      ids.forEach((id) => onDeleteHabit(id));
      setSelectedIds(new Set());
    }
  };

  return (
    <div className="w-full select-none space-y-3 relative">
      {/* Clean, Subtle Filter Pills & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setFilterCategory('active')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filterCategory === 'active'
                ? 'bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f]'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
            }`}
          >
            Active ({activeHabits.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterCategory('study')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filterCategory === 'study'
                ? 'bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f]'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
            }`}
          >
            Study & Reading
          </button>

          <button
            type="button"
            onClick={() => setFilterCategory('fitness')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
              filterCategory === 'fitness'
                ? 'bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f]'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
            }`}
          >
            Gym & Health
          </button>

          <button
            type="button"
            onClick={() => setFilterCategory('archived')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
              filterCategory === 'archived'
                ? 'bg-blue-600 text-white'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
            }`}
          >
            <Archive className="w-3 h-3" />
            <span>Archived ({archivedHabits.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onOpenWorkspaceSettings && (
            <button
              type="button"
              onClick={onOpenWorkspaceSettings}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 text-[#37352f] dark:text-stone-200 rounded-md text-xs font-medium hover:bg-[#efefed] dark:hover:bg-stone-700 transition-colors"
              title="Workspace Settings & Auto-Archive Rules"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
              <span>Settings</span>
              {autoArchiveEnabled && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Auto-archive active" />
              )}
            </button>
          )}

          <button
            onClick={onOpenQuickAdd}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f] rounded-md text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Habit</span>
          </button>
        </div>
      </div>

      {/* Archived Banner Notice */}
      {filterCategory === 'archived' && (
        <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-lg text-xs text-blue-900 dark:text-blue-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Archive className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Archived habits are hidden from the active daily dashboard to keep your views clean. You can restore any habit at any time.
            </span>
          </div>
          {onOpenWorkspaceSettings && (
            <button
              type="button"
              onClick={onOpenWorkspaceSettings}
              className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline shrink-0 ml-2"
            >
              Configure Auto-Archive
            </button>
          )}
        </div>
      )}

      {/* Main Table */}
      <div className="bg-white dark:bg-[#191919] rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[980px]">
            {/* Table Header */}
            <thead>
              <tr className="bg-[#f7f7f5] dark:bg-[#202020] border-b border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f]/70 dark:text-stone-400 font-medium">
                <th className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllDisplaySelected}
                    onChange={handleToggleSelectAll}
                    aria-label="Select all habits"
                    className="rounded border-[#ececeb] dark:border-stone-700 text-blue-600 focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="py-2.5 px-3 w-72">Habit Name / Routine</th>
                <th className="py-2.5 px-3 w-28">Priority</th>
                <th className="py-2.5 px-3 w-48 min-w-[165px]">Daily Target Progress</th>
                {/* 7 Days of the Week */}
                {weekDays.map((day) => (
                  <th 
                    key={day.dateStr}
                    className={`py-2 px-1 text-center w-12 ${
                      day.isToday 
                        ? 'bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 font-bold' 
                        : ''
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] uppercase font-mono">{day.dayShort}</span>
                      <span className={`text-xs ${day.isToday ? 'px-1.5 py-0.2 bg-blue-600 text-white rounded-full text-[10px]' : ''}`}>
                        {day.dayNumber}
                      </span>
                    </div>
                  </th>
                ))}
                <th className="py-2.5 px-3 w-36">Formula Progress</th>
                <th className="py-2.5 px-3 w-20 text-center">Streak</th>
                <th className="py-2.5 px-3 w-28 text-right">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-[#ececeb] dark:divide-[#2e2e2e]">
              {displayHabits.length === 0 ? (
                <tr>
                  <td colSpan={14} className="py-12 text-center text-[#37352f]/40 dark:text-stone-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Sparkles className="w-6 h-6 text-[#37352f]/30 dark:text-stone-600" />
                      <p className="text-sm font-medium">
                        {filterCategory === 'archived' ? 'No habits in the archive' : 'No habits matching this view'}
                      </p>
                      {filterCategory === 'archived' ? (
                        <p className="text-xs text-stone-500">
                          Inactive habits (&gt;{autoArchiveDays} days) can be automatically archived via Workspace Settings.
                        </p>
                      ) : (
                        <button
                          onClick={onOpenQuickAdd}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 mt-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create new habit</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                displayHabits.map((habit) => {
                  const isSelected = selectedIds.has(habit.id);
                  const weekly = getWeeklyCompletion(habit, weekDays);
                  const todayNotes = habit.history[todayStr]?.notes?.trim();
                  const priorityStyle = getPriorityColorClasses(habit.priority);
                  const daysInactive = getDaysSinceLastActive(habit);
                  const isDormant = isHabitInactiveForDays(habit, autoArchiveDays);

                  return (
                    <tr 
                      key={habit.id}
                      className={`hover:bg-[#f7f7f5]/80 dark:hover:bg-stone-800/40 transition-colors group ${
                        isSelected ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                      } ${habit.archived ? 'opacity-80' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRow(habit.id)}
                          aria-label={`Select ${habit.title}`}
                          className="rounded border-[#ececeb] dark:border-stone-700 text-blue-600 focus:ring-0 cursor-pointer"
                        />
                      </td>

                      {/* Habit Title & Icon */}
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onOpenHabitDetail(habit)}
                            className="text-base shrink-0 hover:scale-110 transition-transform cursor-pointer"
                            title="Open Notion page notes"
                          >
                            {habit.icon}
                          </button>
                          <div className="truncate flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <button
                                onClick={() => onOpenHabitDetail(habit)}
                                className="font-medium text-[#37352f] dark:text-stone-100 hover:underline truncate text-left block text-xs cursor-pointer"
                              >
                                {habit.title}
                              </button>

                              {/* Archived or Inactive Indicator */}
                              {habit.archived ? (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                                  Archived
                                </span>
                              ) : isDormant ? (
                                <span 
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                                  title={`No activity in ${daysInactive} days. Eligible for Auto-Archive.`}
                                >
                                  <AlertCircle className="w-2.5 h-2.5" />
                                  <span>{daysInactive}d inactive</span>
                                </span>
                              ) : null}

                              {/* Today Quick Note preview badge */}
                              {todayNotes && (
                                <div className="relative group/note shrink-0 inline-flex items-center">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onOpenHabitDetail(habit);
                                    }}
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[10px] font-medium hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
                                    title={`Today's Note: "${todayNotes}"`}
                                  >
                                    <StickyNote className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                                    <span className="hidden sm:inline">Note</span>
                                  </button>

                                  <div className="absolute left-0 bottom-full mb-1.5 hidden group-hover/note:flex flex-col z-30 w-56 p-2 rounded-md bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 text-[11px] shadow-lg pointer-events-none transition-all">
                                    <div className="flex items-center gap-1 font-semibold text-[10px] text-amber-300 dark:text-amber-700 mb-0.5 uppercase tracking-wider">
                                      <FileText className="w-3 h-3" />
                                      <span>Today's Quick Note</span>
                                    </div>
                                    <p className="leading-snug line-clamp-3 italic">
                                      "{todayNotes}"
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              {onNavigateToGym && (habit.id === 'habit-gym-ppl' || habit.tags.some(t => t.toLowerCase() === 'gym' || t.toLowerCase() === 'ppl split')) && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onNavigateToGym();
                                  }}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-orange-100 hover:bg-orange-200 dark:bg-orange-950 dark:hover:bg-orange-900 text-orange-700 dark:text-orange-300 text-[10px] font-semibold transition-colors cursor-pointer"
                                >
                                  <Dumbbell className="w-2.5 h-2.5" />
                                  <span>PPL Timetable</span>
                                </button>
                              )}
                              {onNavigateToStudyPPL && (habit.tags.some(t => t.toLowerCase().includes('study') || t.toLowerCase().includes('ppl') || t.toLowerCase().includes('coding') || t.toLowerCase().includes('reading')) && !habit.tags.some(t => t.toLowerCase() === 'gym')) && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onNavigateToStudyPPL();
                                  }}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold transition-colors cursor-pointer"
                                >
                                  <GraduationCap className="w-2.5 h-2.5" />
                                  <span>Study Split</span>
                                </button>
                              )}
                              {habit.tags.filter(t => t.toLowerCase() !== 'indoor' && t.toLowerCase() !== 'outdoor').slice(0, 2).map((tag) => (
                                <span 
                                  key={tag}
                                  className="text-[10px] px-1.5 py-0.2 bg-[#efefed] dark:bg-stone-800 text-[#37352f]/60 dark:text-stone-400 rounded-sm font-mono"
                                >
                                  #{tag}
                                </span>
                              ))}
                              {habit.codeSnippet && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenHabitDetail(habit);
                                  }}
                                  className="text-[10px] px-1.5 py-0.2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded-sm font-mono flex items-center gap-1 hover:underline cursor-pointer"
                                  title="View Hands-on Code Snippet"
                                >
                                  <FileCode className="w-3 h-3" />
                                  <span>Code</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Priority Badge */}
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
                          <span className="truncate">{habit.priority}</span>
                        </span>
                      </td>

                      {/* Daily Target Progress Bar */}
                      <td className="py-2.5 px-3">
                        <DailyTargetProgressBar
                          habit={habit}
                          dateStr={todayStr}
                          onUpdateValue={onUpdateDailyValue}
                          onToggleComplete={onToggleDay}
                        />
                      </td>

                      {/* 7 Days of Weekly Grid */}
                      {weekDays.map((day) => {
                        const isCompleted = habit.history[day.dateStr]?.completed;
                        return (
                          <td 
                            key={day.dateStr}
                            className={`py-2 px-1 text-center ${
                              day.isToday ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                            }`}
                          >
                            <button
                              id={`check-${habit.id}-${day.dateStr}`}
                              onClick={() => onToggleDay(habit.id, day.dateStr)}
                              className={`w-6 h-6 rounded border flex items-center justify-center transition-all ${
                                isCompleted
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                  : 'border-[#ececeb] dark:border-stone-700 hover:border-emerald-500 bg-white dark:bg-[#202020] text-[#37352f]/20 dark:text-stone-600'
                              }`}
                              title={`${habit.title} on ${day.dayName}, ${day.dateStr}`}
                            >
                              {isCompleted ? (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              ) : (
                                <span className="text-xs">-</span>
                              )}
                            </button>
                          </td>
                        );
                      })}

                      {/* Formula Progress Bar */}
                      <td className="py-2.5 px-3">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-[#37352f]/60 dark:text-stone-400 font-mono">
                            <span>{weekly.completedCount}/7d</span>
                            <span className="font-semibold text-[#37352f] dark:text-stone-300">
                              {weekly.percentage}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#efefed] dark:bg-stone-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${
                                weekly.percentage >= 100
                                  ? 'bg-emerald-500'
                                  : weekly.percentage >= 50
                                  ? 'bg-blue-600'
                                  : 'bg-[#37352f]/30 dark:bg-stone-600'
                              }`}
                              style={{ width: `${weekly.percentage}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Streak Flame */}
                      <td className="py-2.5 px-3 text-center">
                        <div className="inline-flex items-center gap-1 font-mono font-medium text-[#37352f] dark:text-stone-300 text-xs">
                          <Flame className={`w-3.5 h-3.5 ${
                            habit.streak > 0 
                              ? 'text-orange-500 fill-orange-500' 
                              : 'text-stone-300 dark:text-stone-600'
                          }`} />
                          <span>{habit.streak}d</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100">
                          {habit.targetType === 'time' && !habit.archived && (
                            <button
                              onClick={() => onStartFocusHabit(habit)}
                              className="p-1 text-orange-600 dark:text-orange-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded transition-colors"
                              title="Start Focus Timer"
                            >
                              <Play className="w-3.5 h-3.5 fill-orange-500" />
                            </button>
                          )}

                          {/* Quick Archive or Restore */}
                          {habit.archived ? (
                            <button
                              onClick={() => onRestoreHabit && onRestoreHabit(habit.id)}
                              className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition-colors"
                              title="Restore to active dashboard"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => onArchiveHabit && onArchiveHabit(habit.id)}
                              className="p-1 text-[#37352f]/60 dark:text-stone-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded transition-colors"
                              title="Archive habit to clean dashboard"
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Reset Streak */}
                          {onResetHabitStreak && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Reset streak and history for "${habit.title}" back to 0?`)) {
                                  onResetHabitStreak(habit.id);
                                }
                              }}
                              className="p-1 text-[#37352f]/40 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded transition-colors"
                              title="Reset streak to 0"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => onOpenHabitDetail(habit)}
                            className="p-1 text-[#37352f]/60 hover:text-[#37352f] dark:hover:text-stone-200 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded transition-colors"
                            title="Open habit page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => onDeleteHabit(habit.id)}
                            className="p-1 text-[#37352f]/40 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors"
                            title="Delete habit"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Inline New Habit Row */}
        {filterCategory !== 'archived' && (
          <div className="border-t border-[#ececeb] dark:border-[#2e2e2e] p-2 bg-[#f7f7f5] dark:bg-[#202020]">
            <button
              id="btn-inline-add-row"
              onClick={onOpenQuickAdd}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#37352f]/60 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded transition-colors w-full font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>＋ New habit or daily priority</span>
            </button>
          </div>
        )}
      </div>

      {/* Floating Bulk Action Bar when items are selected */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#252525] dark:bg-[#1a1a1a] text-white border border-[#3e3e3e] shadow-2xl rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs animate-in slide-in-from-bottom-3 duration-200">
          <span className="font-mono bg-stone-700 px-2 py-0.5 rounded text-[11px] font-semibold text-stone-200">
            {selectedIds.size} Selected
          </span>

          <div className="h-4 w-px bg-stone-600" />

          {filterCategory === 'archived' ? (
            <button
              type="button"
              onClick={handleBulkRestoreClick}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition-colors"
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Restore Selected</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleBulkArchiveClick}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-stone-700 hover:bg-stone-600 text-stone-100 rounded font-medium transition-colors"
              title="Archive selected habits to keep dashboard clean"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive Selected</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleBulkResetClick}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-700/80 hover:bg-amber-600 text-white rounded font-medium transition-colors"
            title="Reset streak and completion records to 0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Streaks</span>
          </button>

          <button
            type="button"
            onClick={handleBulkDeleteClick}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-700/80 hover:bg-rose-600 text-white rounded font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <div className="h-4 w-px bg-stone-600" />

          <button
            type="button"
            onClick={handleDeselectAll}
            className="p-1 text-stone-400 hover:text-white rounded transition-colors"
            title="Deselect all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
