import React, { useState } from 'react';
import { Check, Plus, Minus, Edit2, Sparkles } from 'lucide-react';
import { Habit } from '../types';
import { getTodayISO } from '../utils/dates';
import { getDailyTargetProgress } from '../utils/formulas';

export interface DailyTargetProgressBarProps {
  habit: Habit;
  dateStr?: string;
  onUpdateValue?: (habitId: string, dateStr: string, newValue: number) => void;
  onToggleComplete?: (habitId: string, dateStr: string) => void;
  compact?: boolean;
  showQuickControls?: boolean;
  className?: string;
}

export const DailyTargetProgressBar: React.FC<DailyTargetProgressBarProps> = ({
  habit,
  dateStr = getTodayISO(),
  onUpdateValue,
  onToggleComplete,
  compact = false,
  showQuickControls = true,
  className = '',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editInputVal, setEditInputVal] = useState('');

  const { currentValue, targetValue, targetUnit, percentage, isCompleted } =
    getDailyTargetProgress(habit, dateStr);

  const clampedPercentage = Math.min(100, Math.max(0, percentage));

  // Determine appropriate increment step based on habit type & target
  const getStep = () => {
    if (habit.targetType === 'time') {
      if (targetValue >= 60) return 15;
      if (targetValue >= 30) return 10;
      return 5;
    }
    return 1;
  };

  const step = getStep();

  const handleStepIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onUpdateValue) return;
    const nextVal = currentValue + step;
    onUpdateValue(habit.id, dateStr, nextVal);
  };

  const handleStepDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onUpdateValue) return;
    const nextVal = Math.max(0, currentValue - step);
    onUpdateValue(habit.id, dateStr, nextVal);
  };

  const handleQuickComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateValue) {
      if (isCompleted && currentValue >= targetValue) {
        onUpdateValue(habit.id, dateStr, 0);
      } else {
        onUpdateValue(habit.id, dateStr, targetValue);
      }
    } else if (onToggleComplete) {
      onToggleComplete(habit.id, dateStr);
    }
  };

  const handleStartEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onUpdateValue) return;
    setEditInputVal(currentValue.toString());
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    if (!onUpdateValue) return;
    const parsed = parseFloat(editInputVal);
    if (!isNaN(parsed) && parsed >= 0) {
      onUpdateValue(habit.id, dateStr, parsed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  // Color mapping based on percentage completion
  const getBarColorClass = () => {
    if (percentage >= 100) return 'bg-emerald-500 dark:bg-emerald-400';
    if (percentage >= 60) return 'bg-blue-600 dark:bg-blue-500';
    if (percentage > 0) return 'bg-sky-500 dark:bg-sky-400';
    return 'bg-stone-300 dark:bg-stone-700';
  };

  const getPercentageColorClass = () => {
    if (percentage >= 100) return 'text-emerald-600 dark:text-emerald-400 font-bold';
    if (percentage >= 50) return 'text-blue-600 dark:text-blue-400 font-semibold';
    if (percentage > 0) return 'text-sky-600 dark:text-sky-400 font-medium';
    return 'text-stone-400 dark:text-stone-500';
  };

  const remaining = Math.max(0, targetValue - currentValue);
  const tooltipText = isCompleted
    ? `Target Reached: ${currentValue}/${targetValue} ${targetUnit} (${percentage}%)`
    : `${currentValue}/${targetValue} ${targetUnit} (${percentage}%) • ${remaining} ${targetUnit} remaining today`;

  return (
    <div
      id={`daily-progress-${habit.id}`}
      className={`group/daily-bar flex flex-col justify-center space-y-1 select-none min-w-[140px] max-w-[190px] ${className}`}
      title={tooltipText}
    >
      {/* Top row: Value/Target on left, percentage badge on right */}
      <div className="flex items-center justify-between gap-1 leading-none text-xs">
        {/* Value / Target Display */}
        <div className="flex items-center gap-1 min-w-0">
          {isEditing ? (
            <input
              type="number"
              min="0"
              autoFocus
              value={editInputVal}
              onChange={(e) => setEditInputVal(e.target.value)}
              onBlur={handleSaveEdit}
              onKeyDown={handleKeyDown}
              className="w-12 px-1 py-0 text-xs font-mono font-bold bg-white dark:bg-stone-900 border border-blue-500 rounded outline-hidden text-[#37352f] dark:text-stone-100"
            />
          ) : (
            <button
              type="button"
              onClick={handleStartEditing}
              className="inline-flex items-center gap-0.5 hover:underline text-left cursor-pointer group/val"
              title="Click to enter custom value"
            >
              <span className="font-mono font-semibold text-[#37352f] dark:text-stone-200">
                {currentValue}
              </span>
              <span className="text-[11px] text-[#37352f]/60 dark:text-stone-400 truncate">
                /{targetValue} {targetUnit}
              </span>
              {onUpdateValue && (
                <Edit2 className="w-2.5 h-2.5 opacity-0 group-hover/val:opacity-50 text-stone-400 transition-opacity ml-0.5" />
              )}
            </button>
          )}
        </div>

        {/* Percentage or Completion Status */}
        <div className="flex items-center gap-1 shrink-0 font-mono text-[11px]">
          {percentage >= 100 ? (
            <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-bold text-[10.5px]">
              <Check className="w-3 h-3 stroke-[3]" />
              <span>{percentage}%</span>
            </span>
          ) : (
            <span className={getPercentageColorClass()}>{percentage}%</span>
          )}
        </div>
      </div>

      {/* Progress Bar Track */}
      <div className="w-full h-1.5 bg-[#ececeb] dark:bg-stone-800 rounded-full overflow-hidden relative">
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${getBarColorClass()}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>

      {/* Quick Controls: Subtly reveal on row hover if enabled */}
      {showQuickControls && onUpdateValue && !compact && (
        <div className="flex items-center justify-between pt-0.5 opacity-0 group-hover/daily-bar:opacity-100 transition-opacity duration-150 text-[10px]">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleStepDecrement}
              disabled={currentValue <= 0}
              className="px-1 py-0.2 rounded bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title={`Subtract ${step} ${targetUnit}`}
            >
              <Minus className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              onClick={handleStepIncrement}
              className="px-1 py-0.2 rounded bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-colors"
              title={`Add ${step} ${targetUnit}`}
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
            <span className="text-[9px] text-stone-400 font-mono">
              ±{step}
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickComplete}
            className={`px-1.5 py-0.2 rounded text-[10px] font-medium transition-colors ${
              isCompleted
                ? 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
                : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200/80 dark:border-emerald-800/80'
            }`}
            title={isCompleted ? 'Reset to 0' : `Complete ${targetValue} ${targetUnit}`}
          >
            {isCompleted ? 'Reset' : 'Complete'}
          </button>
        </div>
      )}
    </div>
  );
};
