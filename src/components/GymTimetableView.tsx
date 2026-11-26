import React, { useState } from 'react';
import { GymDaySchedule, GymExercise, Habit } from '../types';
import { SEVEN_DAY_POSTER_GYM_SCHEDULE, INITIAL_GYM_SCHEDULE } from '../data/defaultData';
import { 
  Dumbbell, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle, 
  Play, 
  Plus, 
  Trash2, 
  Sparkles, 
  Info,
  Flame,
  ChevronRight,
  RotateCcw,
  Zap,
  Target,
  ShieldCheck,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GymTimetableViewProps {
  schedule: GymDaySchedule[];
  habits: Habit[];
  onUpdateSchedule: (newSchedule: GymDaySchedule[]) => void;
  onOpenTimerModal: (habitId?: string) => void;
  onQuickLogWorkout: (day: GymDaySchedule) => void;
  onAddPresetHabit?: (title: string, icon: string, desc: string, targetType: 'time' | 'count' | 'boolean', targetValue: number, targetUnit: string) => void;
}

export const GymTimetableView: React.FC<GymTimetableViewProps> = ({
  schedule,
  habits,
  onUpdateSchedule,
  onOpenTimerModal,
  onQuickLogWorkout,
  onAddPresetHabit,
}) => {
  // Determine current day of the week
  const todayDayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday, etc.
  const dayKeys: ('Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat')[] = [
    'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
  ];
  const currentDayKey = dayKeys[todayDayIndex];

  const [selectedDayKey, setSelectedDayKey] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'>(
    (currentDayKey === 'Sun' ? 'Sun' : currentDayKey) as any
  );

  // New exercise form
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState('');
  const [newExSets, setNewExSets] = useState(3);
  const [newExReps, setNewExReps] = useState('10-12 reps');
  const [newExTips, setNewExTips] = useState('');

  const selectedDay = schedule.find((s) => s.dayKey === selectedDayKey) || schedule[0];
  const isTodaySelected = selectedDayKey === currentDayKey;

  // Toggle exercise completion
  const handleToggleExercise = (exerciseId: string) => {
    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        exercises: day.exercises.map((ex) => {
          if (ex.id !== exerciseId) return ex;
          const next = !ex.completed;
          if (next) {
            confetti({
              particleCount: 30,
              spread: 50,
              origin: { y: 0.7 }
            });
          }
          return { ...ex, completed: next };
        })
      };
    });
    onUpdateSchedule(updated);
  };

  // Add exercise to current day
  const handleAddExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    const newEx: GymExercise = {
      id: `ex-${Date.now()}`,
      name: newExName.trim(),
      targetMuscle: newExMuscle.trim() || selectedDay.subtitle,
      sets: Number(newExSets) || 3,
      reps: newExReps.trim() || '10-12 reps',
      tips: newExTips.trim() || undefined,
      completed: false
    };

    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        exercises: [...day.exercises, newEx]
      };
    });

    onUpdateSchedule(updated);
    setNewExName('');
    setNewExMuscle('');
    setNewExSets(3);
    setNewExReps('10-12 reps');
    setNewExTips('');
    setShowAddExercise(false);
  };

  // Delete exercise
  const handleDeleteExercise = (exerciseId: string) => {
    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        exercises: day.exercises.filter((ex) => ex.id !== exerciseId)
      };
    });
    onUpdateSchedule(updated);
  };

  // Reset exercise completion for current day
  const handleResetDayChecklist = () => {
    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        exercises: day.exercises.map((ex) => ({ ...ex, completed: false }))
      };
    });
    onUpdateSchedule(updated);
  };

  // Check how many exercises are completed today
  const completedCount = selectedDay.exercises.filter((ex) => ex.completed).length;
  const totalCount = selectedDay.exercises.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Find linked gym habit if any
  const gymHabit = habits.find((h) => 
    h.tags.some(t => t.toLowerCase().includes('gym') || t.toLowerCase().includes('workout') || t.toLowerCase().includes('fitness')) ||
    h.title.toLowerCase().includes('gym') || h.title.toLowerCase().includes('push') || h.title.toLowerCase().includes('workout')
  );

  return (
    <div className="w-full space-y-6 select-none animate-in fade-in duration-200">
      {/* Top Banner: Today's Scheduled Split */}
      <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 sm:p-5 rounded-xl border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-950/70 border border-orange-200 dark:border-orange-800 flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0 shadow-2xs">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-sm sm:text-base text-[#37352f] dark:text-stone-100">
                  Weekly Gym Timetable & Training Split
                </h2>
                {schedule.some(d => d.dayKey === 'Wed' && !d.isRestDay) ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    7-Day Split Plan (Poster)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    4-Day PPL + Rest Split
                  </span>
                )}
              </div>
              <p className="text-xs text-[#37352f]/70 dark:text-stone-400 mt-0.5">
                {schedule.some(d => d.dayKey === 'Wed' && !d.isRestDay)
                  ? '7-Day Muscle Building Split: Chest/Tri, Back/Bi, Shoulders, Legs, Chest/Back, Arms/Abs, Cardio/Abs.'
                  : 'Programmed training protocol with built-in Wednesday and Saturday/Sunday active rest & recovery.'}
              </p>
            </div>
          </div>

          {/* Quick Actions & Preset Switcher */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center bg-white dark:bg-[#252525] border border-[#ececeb] dark:border-stone-700 rounded-md p-0.5 text-[11px] font-medium">
              <button
                onClick={() => {
                  onUpdateSchedule(SEVEN_DAY_POSTER_GYM_SCHEDULE);
                  confetti({ particleCount: 40, spread: 60 });
                }}
                className={`px-2.5 py-1 rounded transition-colors ${
                  schedule.some(d => d.dayKey === 'Wed' && !d.isRestDay)
                    ? 'bg-orange-600 text-white font-bold shadow-2xs'
                    : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-100'
                }`}
                title="Load 7-Day Split Plan from the poster"
              >
                7-Day Poster Split
              </button>
              <button
                onClick={() => {
                  onUpdateSchedule(INITIAL_GYM_SCHEDULE);
                  confetti({ particleCount: 30, spread: 50 });
                }}
                className={`px-2.5 py-1 rounded transition-colors ${
                  !schedule.some(d => d.dayKey === 'Wed' && !d.isRestDay)
                    ? 'bg-blue-600 text-white font-bold shadow-2xs'
                    : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-100'
                }`}
                title="Load 4-Day Push/Pull/Legs + Rest Days"
              >
                4-Day PPL Split
              </button>
            </div>

            <button
              onClick={() => onOpenTimerModal(gymHabit?.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-medium transition-colors shadow-2xs"
              title="Start workout focus timer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Timer</span>
            </button>
            <button
              onClick={() => onQuickLogWorkout(selectedDay)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium transition-colors shadow-2xs"
              title={selectedDay.isRestDay ? "Log completed active recovery" : "Log completed workout to history"}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Log {selectedDay.dayName}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7-Day Timetable Grid (Visual Overview from Image) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {schedule.map((day) => {
          const isCurrentDay = day.dayKey === currentDayKey;
          const isSelected = day.dayKey === selectedDayKey;
          const dayDoneCount = day.exercises.filter((e) => e.completed).length;
          const dayTotalCount = day.exercises.length;
          const dayPercent = dayTotalCount > 0 ? Math.round((dayDoneCount / dayTotalCount) * 100) : 0;

          return (
            <button
              key={day.id}
              onClick={() => setSelectedDayKey(day.dayKey)}
              className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between h-32 relative ${
                isSelected
                  ? 'bg-white dark:bg-[#202020] border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                  : 'bg-white/80 dark:bg-[#191919] border-[#ececeb] dark:border-[#2e2e2e] hover:border-stone-300 dark:hover:border-stone-700'
              }`}
            >
              {/* Day header */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[11px] font-bold font-mono uppercase ${
                    isCurrentDay ? 'text-blue-600 dark:text-blue-400' : 'text-[#37352f]/60 dark:text-stone-400'
                  }`}>
                    {day.dayKey}
                  </span>
                  {isCurrentDay && (
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      TODAY
                    </span>
                  )}
                </div>

                <p className="font-bold text-xs text-[#37352f] dark:text-stone-100 truncate leading-tight">
                  {day.isRestDay ? 'Rest & Recovery' : day.subtitle.split('(')[0].trim()}
                </p>

                <p className="text-[10px] text-[#37352f]/50 dark:text-stone-400 truncate mt-0.5">
                  {day.subtitle.includes('(') 
                    ? day.subtitle.split('(')[1]?.replace(')', '') 
                    : day.subtitle}
                </p>
              </div>

              {/* Day footer progress */}
              <div className="w-full pt-2 border-t border-[#ececeb] dark:border-stone-800">
                {day.isRestDay ? (
                  <span className="text-[10px] text-teal-600 dark:text-teal-400 font-medium">
                    Active Recovery
                  </span>
                ) : (
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#37352f]/50 dark:text-stone-400 mb-1">
                      <span>{dayDoneCount}/{dayTotalCount} ex</span>
                      <span className={dayPercent === 100 ? 'text-emerald-600 font-bold' : ''}>{dayPercent}%</span>
                    </div>
                    <div className="w-full h-1 bg-[#efefed] dark:bg-stone-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          dayPercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${dayPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Day Workout Routine Detail Card */}
      <div className="bg-white dark:bg-[#191919] rounded-xl border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#ececeb] dark:border-[#2e2e2e] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#fafaf9] dark:bg-[#1c1c1c]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {selectedDay.dayName}
              </span>
              {selectedDay.isRestDay && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                  Rest & Recovery
                </span>
              )}
              <h3 className="font-bold text-sm sm:text-base text-[#37352f] dark:text-stone-100">
                {selectedDay.title} — {selectedDay.subtitle}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[11px] text-[#37352f]/50 dark:text-stone-400">Target Muscle Groups:</span>
              {selectedDay.targetMuscles.map((muscle, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700"
                >
                  {muscle}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDayChecklist}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#37352f]/60 hover:text-[#37352f] dark:text-stone-400 dark:hover:text-stone-200 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded transition-colors"
              title="Reset today's checks"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              onClick={() => setShowAddExercise(!showAddExercise)}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Exercise</span>
            </button>
          </div>
        </div>

        {/* Progress bar inside detail */}
        {!selectedDay.isRestDay && (
          <div className="px-4 sm:px-5 py-2.5 bg-white dark:bg-[#191919] border-b border-[#ececeb] dark:border-[#2e2e2e] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[#37352f]/60 dark:text-stone-400">Exercises Completed:</span>
              <span className="font-mono font-bold text-[#37352f] dark:text-stone-100">
                {completedCount} of {totalCount}
              </span>
            </div>
            <div className="flex items-center gap-3 w-48">
              <div className="flex-1 h-2 bg-[#efefed] dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    progressPercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-mono font-bold text-[#37352f] dark:text-stone-200 w-9 text-right">
                {progressPercent}%
              </span>
            </div>
          </div>
        )}

        {/* Add Exercise Inline Form */}
        {showAddExercise && (
          <form
            onSubmit={handleAddExercise}
            className="p-4 bg-[#f7f7f5] dark:bg-stone-900 border-b border-[#ececeb] dark:border-stone-800 space-y-3"
          >
            <h4 className="text-xs font-bold text-[#37352f] dark:text-stone-200">
              Add Exercise to {selectedDay.dayName} ({selectedDay.subtitle})
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                  Exercise Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lateral Cable Raises"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden focus:ring-1 focus:ring-blue-500 text-[#37352f] dark:text-stone-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                  Target Muscle
                </label>
                <input
                  type="text"
                  placeholder="e.g. Lateral Delt"
                  value={newExMuscle}
                  onChange={(e) => setNewExMuscle(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                    Sets
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={newExSets}
                    onChange={(e) => setNewExSets(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                    Reps
                  </label>
                  <input
                    type="text"
                    value={newExReps}
                    onChange={(e) => setNewExReps(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200 font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                Execution Cues / Tips (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 2-second pause at top contraction, avoid momentum"
                value={newExTips}
                onChange={(e) => setNewExTips(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddExercise(false)}
                className="px-3 py-1 text-xs text-[#37352f]/70 dark:text-stone-400 hover:bg-[#ececeb] rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700"
              >
                Save Exercise
              </button>
            </div>
          </form>
        )}

        {/* Exercises List / Table */}
        <div className="divide-y divide-[#ececeb] dark:divide-[#2e2e2e]">
          {selectedDay.exercises.map((ex) => (
            <div
              key={ex.id}
              className={`p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 transition-colors ${
                ex.completed 
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/20' 
                  : 'hover:bg-[#fafaf9] dark:hover:bg-stone-800/30'
              }`}
            >
              <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                {/* Checkbox */}
                <button
                  onClick={() => handleToggleExercise(ex.id)}
                  className="mt-0.5 sm:mt-0 text-stone-400 hover:text-emerald-600 transition-colors shrink-0"
                >
                  {ex.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </button>

                {/* Exercise Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-semibold ${
                      ex.completed 
                        ? 'line-through text-[#37352f]/50 dark:text-stone-400' 
                        : 'text-[#37352f] dark:text-stone-100'
                    }`}>
                      {ex.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-medium bg-stone-100 dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                      {ex.targetMuscle}
                    </span>
                  </div>

                  {ex.tips && (
                    <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mt-0.5 truncate">
                      💡 <span className="italic">{ex.tips}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Sets & Reps Pill */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#37352f] dark:text-stone-200">
                    {ex.sets} sets
                  </span>
                  <span className="text-[10px] text-[#37352f]/50 dark:text-stone-400 block font-mono">
                    {ex.reps}
                  </span>
                </div>

                <button
                  onClick={() => handleDeleteExercise(ex.id)}
                  className="p-1 text-[#37352f]/40 hover:text-rose-600 transition-colors"
                  title="Remove exercise"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {selectedDay.exercises.length === 0 && (
            <div className="p-8 text-center text-xs text-[#37352f]/50 dark:text-stone-500">
              No exercises added yet for {selectedDay.dayName}. Click "+ Add Exercise" above.
            </div>
          )}
        </div>

        {/* Notes banner */}
        {selectedDay.notes && (
          <div className="p-3 bg-[#fafaf9] dark:bg-[#1f1f1f] border-t border-[#ececeb] dark:border-[#2e2e2e] flex items-center gap-2 text-xs text-[#37352f]/70 dark:text-stone-400">
            <Info className="w-3.5 h-3.5 shrink-0 text-blue-500" />
            <span>{selectedDay.notes}</span>
          </div>
        )}
      </div>

      {/* 7-Day Gym Split Plan Poster & Protocol Reference (From User Uploaded Guide) */}
      <div className="bg-white dark:bg-[#1f1f1f] border border-[#ececeb] dark:border-[#2e2e2e] rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ececeb] dark:border-stone-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 uppercase tracking-wide">
                Protocol Reference
              </span>
              <h3 className="font-extrabold text-base text-[#37352f] dark:text-stone-100 tracking-tight">
                7 DAY GYM SPLIT PLAN
              </h3>
            </div>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5 tracking-wider uppercase">
              BUILD MUSCLE • BURN FAT • GET STRONG
            </p>
          </div>

          <button
            onClick={() => {
              onUpdateSchedule(SEVEN_DAY_POSTER_GYM_SCHEDULE);
              confetti({ particleCount: 50, spread: 70 });
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-900 hover:bg-black dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-bold transition-all shadow-xs shrink-0 self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
            <span>Apply 7-Day Plan to Schedule</span>
          </button>
        </div>

        {/* 7 Day Split Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
          {[
            { day: 'Day 1', name: 'Chest & Triceps', color: 'border-rose-500/40 bg-rose-50/20 dark:bg-rose-950/10', exercises: ['Bench Press 4x8-10', 'Incline DB Press 3x10', 'Chest Fly 3x12', 'Push-Ups 3xMAX', 'Triceps Pushdown 3x12', 'Overhead Triceps 3x10'] },
            { day: 'Day 2', name: 'Back & Biceps', color: 'border-blue-500/40 bg-blue-50/20 dark:bg-blue-950/10', exercises: ['Lat Pulldown 4x10', 'Seated Row 3x10', 'Deadlift 3x8', 'Barbell Curl 3x10', 'Hammer Curl 3x12'] },
            { day: 'Day 3', name: 'Shoulders', color: 'border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/10', exercises: ['Shoulder Press 4x10', 'Lateral Raise 3x12', 'Front Raise 3x12', 'Rear Delt Fly 3x12', 'Shrugs 3x15'] },
            { day: 'Day 4', name: 'Legs', color: 'border-purple-500/40 bg-purple-50/20 dark:bg-purple-950/10', exercises: ['Squat 4x10', 'Leg Press 3x12', 'Leg Extension 3x12', 'Hamstring Curl 3x12', 'Calf Raise 4x20'] },
            { day: 'Day 5', name: 'Chest & Back', color: 'border-amber-500/40 bg-amber-50/20 dark:bg-amber-950/10', exercises: ['Incline Bench 3x10', 'Pull-Ups 3xMAX', 'Cable Fly 3x12', 'Barbell Row 3x10'] },
            { day: 'Day 6', name: 'Arms & Abs', color: 'border-cyan-500/40 bg-cyan-50/20 dark:bg-cyan-950/10', exercises: ['Biceps Curl 3x10', 'Triceps Dips 3x12', 'Rope Pushdown 3x12', 'Crunches 3x20', 'Leg Raise 3x15', 'Plank 3x1 min'] },
            { day: 'Day 7', name: 'Cardio & Abs', color: 'border-teal-500/40 bg-teal-50/20 dark:bg-teal-950/10', exercises: ['Treadmill Walk 25m', 'Mountain Climbers 3x30s', 'Russian Twist 3x20', 'Plank 3x1 min'] }
          ].map((item, idx) => (
            <div key={idx} className={`p-2.5 rounded-lg border text-xs flex flex-col justify-between ${item.color}`}>
              <div>
                <div className="font-mono font-bold text-[10px] text-[#37352f]/60 dark:text-stone-400 uppercase">
                  {item.day}
                </div>
                <div className="font-bold text-[#37352f] dark:text-stone-100 text-xs mb-1.5 truncate">
                  {item.name}
                </div>
                <ul className="space-y-0.5 text-[10px] text-[#37352f]/80 dark:text-stone-300 font-mono">
                  {item.exercises.map((ex, i) => (
                    <li key={i} className="truncate">• {ex}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Rules & Guidelines Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {/* Important Rules */}
          <div className="p-3.5 bg-[#fafaf9] dark:bg-[#252525] rounded-lg border border-[#ececeb] dark:border-stone-800 text-xs space-y-1.5">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-rose-600 dark:text-rose-400 font-mono flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Important Rules</span>
            </h4>
            <ul className="space-y-1 text-[#37352f]/80 dark:text-stone-300 text-[11px]">
              <li>⏱️ <b>Workout Time:</b> 60 – 75 mins</li>
              <li>⏳ <b>Rest Between Sets:</b> 60 – 90 sec</li>
              <li>🥩 <b>Protein Daily:</b> Eggs, Chicken, Milk, Peanuts, Dal</li>
              <li>💧 <b>Drink:</b> 3 – 4 Liters Water</li>
              <li>😴 <b>Sleep:</b> 7 – 8 Hours</li>
            </ul>
          </div>

          {/* Tips For Best Results */}
          <div className="p-3.5 bg-[#fafaf9] dark:bg-[#252525] rounded-lg border border-[#ececeb] dark:border-stone-800 text-xs space-y-1.5">
            <h4 className="font-bold text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Tips for Best Results</span>
            </h4>
            <ul className="space-y-1 text-[#37352f]/80 dark:text-stone-300 text-[11px]">
              <li>🔥 Warm-up before every workout (5–10 mins)</li>
              <li>📈 Increase weight gradually (progressive overload)</li>
              <li>🎯 Focus on clean form & mind-muscle technique</li>
              <li>🧘 Rest 1 day when feeling excessively tired</li>
              <li>🗓️ Stay consistent & patient over months</li>
            </ul>
          </div>

          {/* Your Goal */}
          <div className="p-3.5 bg-gradient-to-br from-amber-500/10 to-orange-500/10 dark:from-amber-950/30 dark:to-orange-950/30 rounded-lg border border-amber-200 dark:border-amber-800/60 text-xs flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-[11px] uppercase tracking-wider text-amber-700 dark:text-amber-300 font-mono flex items-center gap-1.5 mb-1.5">
                <Target className="w-3.5 h-3.5" />
                <span>Your Goal</span>
              </h4>
              <p className="font-black text-xs text-[#37352f] dark:text-stone-100 tracking-tight leading-snug">
                FAT LOSS + MUSCLE GAIN = BETTER PHYSIQUE
              </p>
            </div>

            <div className="pt-2 mt-2 border-t border-amber-200/60 dark:border-amber-800/40 text-[10px] font-mono font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex flex-wrap gap-x-2 gap-y-1">
              <span>HIGH PROTEIN</span>
              <span>• CLEAN FOOD</span>
              <span>• NO JUNK</span>
              <span>• TRAIN HARD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
