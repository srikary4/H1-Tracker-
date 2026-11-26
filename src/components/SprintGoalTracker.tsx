import React, { useState } from 'react';
import { SprintGoal } from '../types';
import { Target, CheckSquare, Plus, Calendar, Clock, Sparkles, Check, Trash2 } from 'lucide-react';

interface SprintGoalTrackerProps {
  goals: SprintGoal[];
  onToggleGoalChecklist: (goalId: string, checkId: string) => void;
  onAddGoal: (goal: Omit<SprintGoal, 'id' | 'progressPercent'>) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const SprintGoalTracker: React.FC<SprintGoalTrackerProps> = ({
  goals,
  onToggleGoalChecklist,
  onAddGoal,
  onDeleteGoal
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Reading' | 'Gym' | 'General'>('Reading');
  const [deliverable, setDeliverable] = useState('');
  const [targetDate, setTargetDate] = useState('2026-09-30');
  const [checklistRaw, setChecklistRaw] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const checklist = checklistRaw
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line, idx) => ({
        id: `c-new-${Date.now()}-${idx}`,
        text: line.replace(/^-\s*|^\[\s*\]\s*/, '').trim(),
        done: false,
      }));

    onAddGoal({
      title: title.trim(),
      category,
      targetDate,
      status: 'In Progress',
      deliverable: deliverable.trim() || 'Milestone deliverable or achievement.',
      checklist: checklist.length > 0 ? checklist : [
        { id: `c-default-1`, text: 'Establish baseline schedule', done: false },
        { id: `c-default-2`, text: 'Track daily adherence for 14 days', done: false },
        { id: `c-default-3`, text: 'Complete milestone review', done: false }
      ]
    });

    setTitle('');
    setDeliverable('');
    setChecklistRaw('');
    setShowAddForm(false);
  };

  const getCategoryBadge = (cat?: string) => {
    if (cat === 'Gym') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800';
    }
    return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800';
  };

  return (
    <div className="w-full space-y-4 select-none">
      {/* Header Banner */}
      <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-[#37352f] dark:text-stone-100">
              30-Day Milestone Sprints
            </h2>
            <p className="text-xs text-[#37352f]/60 dark:text-stone-400">
              Structured sprint targets pairing daily Reading & Gym consistency with tangible milestones.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Milestone</span>
        </button>
      </div>

      {/* Add Sprint Modal / Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-md space-y-3"
        >
          <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100">
            Create 30-Day Milestone Target
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                Milestone Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Read 2 Deep Work Books & Complete 20 Gym Sessions"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden focus:ring-1 focus:ring-blue-500 text-[#37352f] dark:text-stone-200"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
                Habit Track
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200"
              >
                <option value="Reading">Reading</option>
                <option value="Gym">Gym</option>
                <option value="General">General Habit Routine</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
              Tangible Deliverable / Outcome
            </label>
            <input
              type="text"
              placeholder="e.g. Read 600 total pages with 10 written summaries"
              value={deliverable}
              onChange={(e) => setDeliverable(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#37352f]/70 dark:text-stone-400 mb-1">
              Checklist Milestones (One per line)
            </label>
            <textarea
              rows={3}
              placeholder="Finish Atomic Habits chapters 1-5&#10;Log 12 Gym workouts with progressive overload&#10;Write comprehensive book summary"
              value={checklistRaw}
              onChange={(e) => setChecklistRaw(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded outline-hidden text-[#37352f] dark:text-stone-200 font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs text-[#37352f]/70 dark:text-stone-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700"
            >
              Add Milestone
            </button>
          </div>
        </form>
      )}

      {/* Sprints Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {goals.map((goal) => {
          const completedCount = goal.checklist.filter((c) => c.done).length;
          const totalCount = goal.checklist.length;
          const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
          const badgeClass = getCategoryBadge(goal.category);

          return (
            <div
              key={goal.id}
              className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium border ${badgeClass}`}>
                    {goal.category || 'Habit Sprint'}
                  </span>

                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="text-[#37352f]/40 hover:text-rose-600 p-1"
                    title="Delete milestone"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="font-bold text-xs text-[#37352f] dark:text-stone-100 mb-1 leading-snug">
                  {goal.title}
                </h3>
                <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mb-3">
                  🎯 <strong className="font-semibold text-[#37352f] dark:text-stone-300">Deliverable:</strong> {goal.deliverable}
                </p>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#37352f]/60 dark:text-stone-400 mb-1">
                    <span>{completedCount} of {totalCount} completed</span>
                    <span className="font-bold text-[#37352f] dark:text-stone-200">{percent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#efefed] dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-1.5 border-t border-[#ececeb] dark:border-stone-800 pt-3">
                  {goal.checklist.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center gap-2 text-xs text-[#37352f]/80 dark:text-stone-300 hover:text-[#37352f] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => onToggleGoalChecklist(goal.id, item.id)}
                        className="rounded border-[#ececeb] dark:border-stone-700 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className={item.done ? 'line-through text-[#37352f]/40 dark:text-stone-500' : ''}>
                        {item.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Target Date Footer */}
              <div className="mt-4 pt-2 border-t border-[#ececeb] dark:border-stone-800 flex items-center justify-between text-[11px] font-mono text-[#37352f]/50 dark:text-stone-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Target: {goal.targetDate}
                </span>
                <span className={percent === 100 ? 'text-emerald-600 font-bold' : ''}>
                  {percent === 100 ? 'Completed' : 'In Progress'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
