import React from 'react';
import { Habit } from '../types';
import { getRecentDays, getTodayISO } from '../utils/dates';
import { Flame, Check, Sparkles, Plus } from 'lucide-react';
import { getPriorityColorClasses } from '../utils/formulas';

interface HabitMatrixViewProps {
  habits: Habit[];
  onToggleDay: (habitId: string, dateStr: string) => void;
  onOpenHabitDetail: (habit: Habit) => void;
  onOpenQuickAdd: () => void;
}

export const HabitMatrixView: React.FC<HabitMatrixViewProps> = ({
  habits,
  onToggleDay,
  onOpenHabitDetail,
  onOpenQuickAdd,
}) => {
  const days = getRecentDays(28); // 4 full weeks
  const todayStr = getTodayISO();

  return (
    <div className="w-full bg-white dark:bg-[#191919] rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] overflow-hidden shadow-2xs select-none">
      <div className="p-3.5 border-b border-[#ececeb] dark:border-[#2e2e2e] bg-[#f7f7f5] dark:bg-[#202020] flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-xs text-[#37352f] dark:text-stone-100">
            28-Day Habit Adherence Matrix
          </h2>
          <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400">
            Click any cell to toggle completion for that day. Track your daily learning rhythm.
          </p>
        </div>

        <button
          onClick={onOpenQuickAdd}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>Add Habit</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[920px]">
          <thead>
            <tr className="bg-[#f7f7f5] dark:bg-[#202020] border-b border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f]/70 dark:text-stone-400">
              <th className="py-2.5 px-4 w-64 sticky left-0 bg-[#f7f7f5] dark:bg-[#202020] z-10 font-medium">
                Habit Track
              </th>
              {days.map((d) => (
                <th
                  key={d.dateStr}
                  className={`py-1.5 px-0.5 text-center w-7 ${
                    d.isToday
                      ? 'bg-blue-100/80 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 font-bold'
                      : ''
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] uppercase font-mono">{d.dayShort}</span>
                    <span className="text-[10px]">{d.dayNumber}</span>
                  </div>
                </th>
              ))}
              <th className="py-2.5 px-3 w-16 text-center font-medium">Streak</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#ececeb] dark:divide-[#2e2e2e]">
            {habits.map((habit) => {
              const priorityStyle = getPriorityColorClasses(habit.priority);
              return (
                <tr
                  key={habit.id}
                  className="hover:bg-[#f7f7f5]/80 dark:hover:bg-stone-800/40 transition-colors"
                >
                  {/* Sticky Habit Header */}
                  <td className="py-2 px-4 sticky left-0 bg-white dark:bg-[#191919] z-10 shadow-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-base shrink-0">{habit.icon}</span>
                      <div className="truncate">
                        <button
                          onClick={() => onOpenHabitDetail(habit)}
                          className="font-medium text-[#37352f] dark:text-stone-100 hover:underline truncate block text-xs text-left"
                        >
                          {habit.title}
                        </button>
                        <span className={`inline-block text-[9px] px-1 py-0.2 rounded mt-0.5 border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
                          {habit.priority}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* 28 Day Cells */}
                  {days.map((d) => {
                    const isDone = habit.history[d.dateStr]?.completed;
                    return (
                      <td
                        key={d.dateStr}
                        className={`p-0.5 text-center ${
                          d.isToday ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                        }`}
                      >
                        <button
                          onClick={() => onToggleDay(habit.id, d.dateStr)}
                          className={`w-6 h-6 rounded-xs transition-all flex items-center justify-center mx-auto ${
                            isDone
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'bg-[#efefed] dark:bg-stone-800/60 hover:bg-[#ececeb] dark:hover:bg-stone-700 text-transparent'
                          }`}
                          title={`${habit.title} on ${d.dateStr}: ${isDone ? 'Completed' : 'Not completed'}`}
                        >
                          {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                      </td>
                    );
                  })}

                  {/* Streak */}
                  <td className="py-2 px-2 text-center">
                    <div className="flex items-center justify-center gap-1 font-mono text-[11px] font-semibold text-[#37352f] dark:text-stone-300">
                      <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                      <span>{habit.streak}d</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
