import React, { useState } from 'react';
import { 
  StudyPPLDaySchedule, 
  StudyPPLTask, 
  StudyPPLCategory, 
  Habit 
} from '../types';
import { 
  Code2, 
  BookOpen, 
  Cpu, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Play, 
  RotateCcw, 
  Sparkles, 
  ArrowRight,
  Flame,
  Lightbulb,
  Check,
  GraduationCap,
  Layers,
  ChevronRight,
  Target
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getTodayISO } from '../utils/dates';

interface StudyPPLViewProps {
  schedule: StudyPPLDaySchedule[];
  habits: Habit[];
  onUpdateSchedule: (schedule: StudyPPLDaySchedule[]) => void;
  onOpenTimerModal: (habitId?: string) => void;
  onQuickLogStudy: (day: StudyPPLDaySchedule) => void;
  onAddStudySessionLog?: (title: string, durationMinutes: number, category: string) => void;
}

export const StudyPPLView: React.FC<StudyPPLViewProps> = ({
  schedule,
  habits,
  onUpdateSchedule,
  onOpenTimerModal,
  onQuickLogStudy,
  onAddStudySessionLog,
}) => {
  // Determine current day key
  const todayDayIndex = new Date().getDay(); // 0 is Sun, 1 is Mon
  const dayKeyMap: Record<number, 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'> = {
    0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat'
  };
  const currentDayKey = dayKeyMap[todayDayIndex];

  const [selectedDayKey, setSelectedDayKey] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'>(currentDayKey);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('');
  const [newTaskMinutes, setNewTaskMinutes] = useState(45);
  const [newTaskCues, setNewTaskCues] = useState('');

  const selectedDay = schedule.find((d) => d.dayKey === selectedDayKey) || schedule[0];

  // Helper colors for Push, Pull, Legs, Review
  const getCategoryStyles = (category: StudyPPLCategory | 'Push' | 'Pull' | 'Legs' | 'Review') => {
    switch (category) {
      case 'Push':
        return {
          bg: 'bg-blue-50 dark:bg-blue-950/40',
          border: 'border-blue-200 dark:border-blue-900',
          text: 'text-blue-700 dark:text-blue-300',
          badge: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
          icon: Code2,
          verb: 'Create',
          desc: 'Coding & Projects'
        };
      case 'Pull':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          border: 'border-emerald-200 dark:border-emerald-900',
          text: 'text-emerald-700 dark:text-emerald-300',
          badge: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          icon: BookOpen,
          verb: 'Learn',
          desc: 'Reading & Courses'
        };
      case 'Legs':
        return {
          bg: 'bg-purple-50 dark:bg-purple-950/40',
          border: 'border-purple-200 dark:border-purple-900',
          text: 'text-purple-700 dark:text-purple-300',
          badge: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
          icon: Cpu,
          verb: 'Revise',
          desc: 'Foundation Subjects'
        };
      case 'Review':
      default:
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/40',
          border: 'border-amber-200 dark:border-amber-900',
          text: 'text-amber-700 dark:text-amber-300',
          badge: 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          icon: GraduationCap,
          verb: 'Review',
          desc: 'Sprint & Recovery'
        };
    }
  };

  // Toggle single task completion
  const handleToggleTask = (taskId: string) => {
    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      const nextTasks = day.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const isCompleted = !t.completed;
        return { ...t, completed: isCompleted };
      });
      return { ...day, tasks: nextTasks };
    });

    onUpdateSchedule(updated);

    // Check if all tasks for this day are completed
    const dayObj = updated.find((d) => d.dayKey === selectedDayKey);
    if (dayObj && dayObj.tasks.length > 0 && dayObj.tasks.every((t) => t.completed)) {
      try {
        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  };

  // Add custom task to current day
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    const newTask: StudyPPLTask = {
      id: `task-${Date.now()}`,
      name: newTaskName.trim(),
      category: selectedDay.splitType === 'Review' ? 'Pull' : (selectedDay.splitType as any),
      subjectOrTopic: newTaskSubject.trim() || 'General Engineering',
      targetMinutes: Number(newTaskMinutes) || 45,
      actionCues: newTaskCues.trim() || undefined,
      completed: false
    };

    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        tasks: [...day.tasks, newTask]
      };
    });

    onUpdateSchedule(updated);
    setNewTaskName('');
    setNewTaskSubject('');
    setNewTaskCues('');
    setIsAddingTask(false);
  };

  // Delete task
  const handleDeleteTask = (taskId: string) => {
    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        tasks: day.tasks.filter((t) => t.id !== taskId)
      };
    });
    onUpdateSchedule(updated);
  };

  // Reset completion checklist for current day
  const handleResetDay = () => {
    const updated = schedule.map((day) => {
      if (day.dayKey !== selectedDayKey) return day;
      return {
        ...day,
        tasks: day.tasks.map((t) => ({ ...t, completed: false }))
      };
    });
    onUpdateSchedule(updated);
  };

  // Stats
  const completedTasks = selectedDay.tasks.filter((t) => t.completed).length;
  const totalTasks = selectedDay.tasks.length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalMinutesPlanned = selectedDay.tasks.reduce((sum, t) => sum + (t.targetMinutes || 0), 0);

  const activeCategoryStyle = getCategoryStyles(selectedDay.splitType);

  return (
    <div className="w-full space-y-6 select-none animate-in fade-in duration-200">
      {/* Top Banner: Study PPL Concept Header */}
      <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 sm:p-5 rounded-xl border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 shadow-2xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-sm sm:text-base text-[#37352f] dark:text-stone-100">
                  Study PPL Split System
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Push / Pull / Legs (Study Edition)
                </span>
              </div>
              <p className="text-xs text-[#37352f]/70 dark:text-stone-400 mt-0.5">
                BTech productivity architecture: <strong>Push</strong> (Create/Coding), <strong>Pull</strong> (Learn/Reading), <strong>Legs</strong> (Revise/Foundations).
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onOpenTimerModal()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-medium transition-colors shadow-2xs cursor-pointer"
              title="Launch study focus timer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Study Timer</span>
            </button>

            <button
              onClick={() => onQuickLogStudy(selectedDay)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium transition-colors shadow-2xs cursor-pointer"
              title="Log completed study block"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Log {selectedDay.dayName} Block</span>
            </button>
          </div>
        </div>

        {/* 3 Pillar Summary Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4 pt-3 border-t border-[#ececeb] dark:border-[#2e2e2e]">
          <div className="p-2 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300">PUSH = Create</span>
              <p className="text-[10px] text-blue-900/70 dark:text-blue-200/70">Hands-on LeetCode DSA, project features, code commits.</p>
            </div>
          </div>

          <div className="p-2 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">PULL = Learn</span>
              <p className="text-[10px] text-emerald-900/70 dark:text-emerald-200/70">System Design lectures, technical books, architecture docs.</p>
            </div>
          </div>

          <div className="p-2 rounded-lg bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <div>
              <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300">LEGS = Revise</span>
              <p className="text-[10px] text-purple-900/70 dark:text-purple-200/70">Foundations: OS, DBMS, Networks, flashcards & core CS.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Timetable Grid Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {schedule.map((day) => {
          const isCurrentDay = day.dayKey === currentDayKey;
          const isSelected = day.dayKey === selectedDayKey;
          const dayDone = day.tasks.filter((t) => t.completed).length;
          const dayTotal = day.tasks.length;
          const dayPercent = dayTotal > 0 ? Math.round((dayDone / dayTotal) * 100) : 0;
          const style = getCategoryStyles(day.splitType);
          const IconComp = style.icon;

          return (
            <button
              key={day.id}
              onClick={() => setSelectedDayKey(day.dayKey)}
              className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between h-32 relative cursor-pointer ${
                isSelected
                  ? 'bg-white dark:bg-[#202020] border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                  : 'bg-white/80 dark:bg-[#191919] border-[#ececeb] dark:border-[#2e2e2e] hover:border-stone-300 dark:hover:border-stone-700'
              }`}
            >
              {/* Day header */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[11px] font-bold font-mono uppercase ${
                    isCurrentDay ? 'text-indigo-600 dark:text-indigo-400' : 'text-[#37352f]/60 dark:text-stone-400'
                  }`}>
                    {day.dayKey}
                  </span>
                  {isCurrentDay && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" title="Today" />
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <IconComp className={`w-3.5 h-3.5 ${style.text}`} />
                  <span className={`text-xs font-bold ${style.text}`}>
                    {day.splitType}
                  </span>
                </div>

                <p className="text-[10px] text-[#37352f]/50 dark:text-stone-500 truncate mt-0.5">
                  {style.verb}: {style.desc}
                </p>
              </div>

              {/* Progress Footer */}
              <div className="w-full mt-2 pt-2 border-t border-[#ececeb] dark:border-[#2e2e2e]">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#37352f]/50 dark:text-stone-400">
                  <span>{dayDone}/{dayTotal} tasks</span>
                  <span className="font-semibold">{dayPercent}%</span>
                </div>
                <div className="w-full h-1 bg-[#efefed] dark:bg-stone-800 rounded-full overflow-hidden mt-1">
                  <div
                    className={`h-full transition-all duration-300 ${
                      dayPercent === 100
                        ? 'bg-emerald-500'
                        : dayPercent > 0
                        ? 'bg-indigo-600'
                        : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                    style={{ width: `${dayPercent}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Schedule & Action Dashboard */}
      <div className="bg-white dark:bg-[#191919] p-4 sm:p-6 rounded-xl border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs space-y-5">
        {/* Header of selected day */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ececeb] dark:border-[#2e2e2e]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded">
                {selectedDay.dayName}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#37352f] dark:text-stone-100 flex items-center gap-2">
                {selectedDay.title}
              </h3>
              <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${activeCategoryStyle.badge}`}>
                {selectedDay.splitType} Split ({activeCategoryStyle.verb})
              </span>
            </div>
            <p className="text-xs text-[#37352f]/60 dark:text-stone-400 mt-1">
              {selectedDay.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDay}
              className="px-2.5 py-1.5 rounded text-xs font-medium text-[#37352f]/60 hover:text-[#37352f] dark:text-stone-400 dark:hover:text-stone-200 hover:bg-[#efefed] dark:hover:bg-stone-800 transition-colors flex items-center gap-1 cursor-pointer"
              title="Reset today's study checklist"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Day</span>
            </button>

            <button
              onClick={() => setIsAddingTask(!isAddingTask)}
              className="px-3 py-1.5 rounded text-xs font-medium bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Study Task</span>
            </button>
          </div>
        </div>

        {/* Focus Areas Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#37352f]/50 dark:text-stone-400 mr-1">
            Target Focus:
          </span>
          {selectedDay.focusAreas.map((area, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded text-[11px] bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f]/80 dark:text-stone-300 font-mono"
            >
              #{area}
            </span>
          ))}
          <span className="text-[11px] text-[#37352f]/50 dark:text-stone-400 ml-auto font-mono">
            Planned: ~{totalMinutesPlanned} mins
          </span>
        </div>

        {/* Inline Add Task Form */}
        {isAddingTask && (
          <form
            onSubmit={handleAddTask}
            className="p-4 rounded-lg bg-[#f7f7f5] dark:bg-[#202020] border border-indigo-200 dark:border-indigo-900 space-y-3 animate-in fade-in"
          >
            <div className="font-semibold text-xs text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Add New Study Task to {selectedDay.dayName}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-medium text-[#37352f]/60 dark:text-stone-400 mb-1">
                  Task Name / Problem Title
                </label>
                <input
                  type="text"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="e.g. Solve 2 LeetCode Mediums on Graphs"
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-[#ececeb] dark:border-stone-700 bg-white dark:bg-[#191919] text-[#37352f] dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[10px] font-medium text-[#37352f]/60 dark:text-stone-400 mb-1">
                  Subject / Topic
                </label>
                <input
                  type="text"
                  value={newTaskSubject}
                  onChange={(e) => setNewTaskSubject(e.target.value)}
                  placeholder="e.g. DSA, Operating Systems, React"
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-[#ececeb] dark:border-stone-700 bg-white dark:bg-[#191919] text-[#37352f] dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-medium text-[#37352f]/60 dark:text-stone-400 mb-1">
                  Target Duration (Minutes)
                </label>
                <input
                  type="number"
                  value={newTaskMinutes}
                  onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                  min={5}
                  max={240}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-[#ececeb] dark:border-stone-700 bg-white dark:bg-[#191919] text-[#37352f] dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-medium text-[#37352f]/60 dark:text-stone-400 mb-1">
                  Action Cues & Tips (Optional)
                </label>
                <input
                  type="text"
                  value={newTaskCues}
                  onChange={(e) => setNewTaskCues(e.target.value)}
                  placeholder="e.g. Draw recursion tree on paper first, check time bounds"
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-[#ececeb] dark:border-stone-700 bg-white dark:bg-[#191919] text-[#37352f] dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingTask(false)}
                className="px-2.5 py-1 rounded text-xs text-[#37352f]/60 hover:text-[#37352f] dark:text-stone-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-medium shadow-2xs"
              >
                Save Task
              </button>
            </div>
          </form>
        )}

        {/* Task Checklist Items */}
        <div className="space-y-2.5">
          {selectedDay.tasks.length === 0 ? (
            <div className="text-center py-8 text-[#37352f]/50 dark:text-stone-500 text-xs">
              No tasks scheduled for this day. Click "+ Add Study Task" to add your syllabus goals.
            </div>
          ) : (
            selectedDay.tasks.map((task, idx) => {
              const taskCategoryStyle = getCategoryStyles(task.category);

              return (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    task.completed
                      ? 'bg-[#f7f7f5]/80 dark:bg-[#202020]/60 border-emerald-200 dark:border-emerald-950 text-[#37352f]/60 dark:text-stone-400'
                      : 'bg-white dark:bg-[#1c1c1c] border-[#ececeb] dark:border-[#2e2e2e] hover:border-indigo-300 dark:hover:border-stone-600'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {/* Checkbox button */}
                    <button
                      onClick={() => handleToggleTask(task.id)}
                      className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all shrink-0 mt-0.5 cursor-pointer ${
                        task.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                          : 'border-[#ececeb] dark:border-stone-700 hover:border-emerald-500 bg-white dark:bg-[#202020]'
                      }`}
                      title={task.completed ? 'Mark incomplete' : 'Mark completed'}
                    >
                      {task.completed ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : (
                        <span className="text-xs text-transparent">✓</span>
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold border ${taskCategoryStyle.badge}`}>
                          {task.category}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#efefed] dark:bg-stone-800 text-[#37352f]/60 dark:text-stone-400 font-mono">
                          {task.subjectOrTopic}
                        </span>
                        <span className="text-[10px] text-[#37352f]/50 dark:text-stone-400 font-mono">
                          ⏱️ {task.targetMinutes} mins
                        </span>
                      </div>

                      <p className={`text-xs sm:text-sm font-semibold text-[#37352f] dark:text-stone-100 ${
                        task.completed ? 'line-through text-[#37352f]/50 dark:text-stone-500' : ''
                      }`}>
                        {task.name}
                      </p>

                      {task.actionCues && (
                        <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mt-1 flex items-start gap-1">
                          <Lightbulb className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
                          <span>{task.actionCues}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => onOpenTimerModal()}
                      className="flex items-center gap-1 px-2 py-1 rounded bg-[#efefed] hover:bg-indigo-50 dark:bg-stone-800 dark:hover:bg-indigo-950 text-[#37352f]/80 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-medium transition-colors cursor-pointer"
                      title="Launch timer for this task"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{task.targetMinutes}m</span>
                    </button>

                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1.5 rounded text-[#37352f]/40 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Daily Completion Summary */}
        <div className="p-3 rounded-lg bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-[#2e2e2e] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#37352f] dark:text-stone-200">
              {completedTasks} of {totalTasks} study sessions completed ({progressPercent}%)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {progressPercent === 100 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> All sessions crushed today!
              </span>
            ) : (
              <span className="text-[#37352f]/50 dark:text-stone-400">
                {totalTasks - completedTasks} remaining for target completion
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Notion-Style Educational Callout: Why Study PPL Split Works */}
      <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 text-xs space-y-2">
        <div className="flex items-center gap-2 font-bold text-indigo-900 dark:text-indigo-300">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>The BTech Study PPL Methodology: Train Brain Like Muscles</span>
        </div>
        <p className="text-[#37352f]/80 dark:text-stone-300 leading-relaxed">
          Most students burn out because they only perform passive <strong>Pull</strong> (endless video tutorials) or panic-cram foundations before exams. 
          By adopting the <strong>Push / Pull / Legs</strong> split:
        </p>
        <ul className="list-disc list-inside space-y-1 text-[#37352f]/70 dark:text-stone-400 pl-1">
          <li><strong>Mon & Thu (Push / Create):</strong> Active output only. Writing code, solving LeetCode problems, implementing features.</li>
          <li><strong>Tue & Fri (Pull / Learn):</strong> Ingesting high-signal knowledge. Watching architecture lectures, reading tech books, studying documentation.</li>
          <li><strong>Wed & Sat (Legs / Revise):</strong> Strengthening foundational pillars (OS, DBMS, Computer Networks, Spaced Repetition) so you never fail core CS rounds.</li>
          <li><strong>Sunday (Recovery & Planning):</strong> Retrospective review, cleaning up GitHub repos, planning next week's split.</li>
        </ul>
      </div>
    </div>
  );
};
