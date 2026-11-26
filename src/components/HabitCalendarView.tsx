import React, { useState } from 'react';
import { Habit } from '../types';
import { getMonthDays, getTodayISO } from '../utils/dates';
import { ChevronLeft, ChevronRight, Check, Flame, Sparkles } from 'lucide-react';
import { getPriorityColorClasses } from '../utils/formulas';

interface HabitCalendarViewProps {
  habits: Habit[];
  onToggleDay: (habitId: string, dateStr: string) => void;
  onOpenHabitDetail: (habit: Habit) => void;
}

export const HabitCalendarView: React.FC<HabitCalendarViewProps> = ({
  habits,
  onToggleDay,
  onOpenHabitDetail,
}) => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(getTodayISO());

  const { days, monthName } = getMonthDays(currentYear, currentMonth);
  const todayStr = getTodayISO();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#191919] rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] overflow-hidden shadow-2xs select-none">
      {/* Calendar Month Controls */}
      <div className="p-3.5 border-b border-[#ececeb] dark:border-[#2e2e2e] bg-[#f7f7f5] dark:bg-[#202020] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm text-[#37352f] dark:text-stone-100">
            {monthName} {currentYear}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setCurrentYear(today.getFullYear());
              setCurrentMonth(today.getMonth());
              setSelectedDay(todayStr);
            }}
            className="px-2.5 py-1 text-xs border border-[#ececeb] dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-[#efefed] dark:hover:bg-stone-700 rounded text-[#37352f] dark:text-stone-300 transition-colors font-medium shadow-2xs"
          >
            Today
          </button>
          <button
            onClick={handlePrevMonth}
            className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded text-[#37352f]/70 dark:text-stone-400"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded text-[#37352f]/70 dark:text-stone-400"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#ececeb] dark:divide-[#2e2e2e]">
        {/* Main 7-Column Calendar Grid */}
        <div className="lg:col-span-3 p-3.5">
          {/* Day Headers (Mon - Sun) */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-semibold text-[#37352f]/60 dark:text-stone-400 mb-1.5">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>

          {/* Calendar Cells */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const completedHabits = habits.filter((h) => h.history[d.dateStr]?.completed);
              const isSelected = selectedDay === d.dateStr;
              const hasItems = completedHabits.length > 0;

              return (
                <div
                  key={d.dateStr}
                  onClick={() => setSelectedDay(d.dateStr)}
                  className={`min-h-[76px] p-1.5 rounded border transition-all cursor-pointer flex flex-col justify-between ${
                    !d.inCurrentMonth
                      ? 'opacity-35 bg-[#f7f7f5]/50 dark:bg-stone-900/30 border-transparent'
                      : isSelected
                      ? 'border-blue-500 ring-1 ring-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
                      : d.isToday
                      ? 'border-blue-300 dark:border-blue-800 bg-blue-50/20 dark:bg-blue-950/10'
                      : 'border-[#ececeb] dark:border-stone-800 bg-white dark:bg-[#1f1f1f] hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-mono font-medium ${
                        d.isToday
                          ? 'w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px]'
                          : 'text-[#37352f] dark:text-stone-300'
                      }`}
                    >
                      {d.dayNumber}
                    </span>

                    {hasItems && (
                      <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                        {completedHabits.length}/{habits.length}
                      </span>
                    )}
                  </div>

                  {/* Habit Emojis on that day */}
                  <div className="flex flex-wrap gap-0.5 mt-1 overflow-hidden max-h-7">
                    {completedHabits.slice(0, 5).map((h) => (
                      <span key={h.id} className="text-xs" title={h.title}>
                        {h.icon}
                      </span>
                    ))}
                    {completedHabits.length > 5 && (
                      <span className="text-[9px] text-[#37352f]/40 font-mono">
                        +{completedHabits.length - 5}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Checklist Panel */}
        <div className="p-4 bg-[#f7f7f5]/60 dark:bg-[#202020]/40 flex flex-col">
          <div className="pb-3 border-b border-[#ececeb] dark:border-[#2e2e2e] mb-3">
            <span className="text-[10px] font-mono uppercase text-blue-600 dark:text-blue-400 font-semibold tracking-wider">
              {selectedDay === todayStr ? "Today's Agenda" : 'Selected Date'}
            </span>
            <h3 className="font-bold text-sm text-[#37352f] dark:text-stone-100">
              {selectedDay}
            </h3>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto max-h-[420px] pr-1">
            {habits.map((habit) => {
              const isDone = selectedDay ? habit.history[selectedDay]?.completed : false;
              const priorityStyle = getPriorityColorClasses(habit.priority);

              return (
                <div
                  key={habit.id}
                  className="p-2.5 bg-white dark:bg-[#191919] border border-[#ececeb] dark:border-stone-800 rounded flex items-center justify-between gap-2 shadow-2xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-base">{habit.icon}</span>
                    <div className="truncate">
                      <p className="text-xs font-medium text-[#37352f] dark:text-stone-100 truncate">
                        {habit.title}
                      </p>
                      <span className={`text-[10px] px-1 rounded border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
                        {habit.priority}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => selectedDay && onToggleDay(habit.id, selectedDay)}
                    className={`w-6 h-6 rounded border flex items-center justify-center transition-colors shrink-0 ${
                      isDone
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-[#ececeb] dark:border-stone-700 bg-[#f7f7f5] dark:bg-stone-800 hover:bg-[#efefed]'
                    }`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
