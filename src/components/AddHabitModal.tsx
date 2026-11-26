import React, { useState } from 'react';
import { Habit, Priority, TargetType } from '../types';
import { getTodayISO } from '../utils/dates';
import { X, Sparkles, Plus, BookOpen, Dumbbell, Zap, GraduationCap, Sun, Compass } from 'lucide-react';
import { getPriorityColorClasses } from '../utils/formulas';
import { SEM5_INDOOR_HABITS, SEM5_OUTDOOR_HABITS } from '../data/defaultData';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddHabit: (habit: Habit) => void;
}

const TEMPLATE_PRESETS: Omit<Habit, 'id' | 'createdAt' | 'history' | 'streak' | 'longestStreak'>[] = [
  ...SEM5_INDOOR_HABITS.map(({ id, createdAt, history, streak, longestStreak, ...rest }) => rest),
  ...SEM5_OUTDOOR_HABITS.map(({ id, createdAt, history, streak, longestStreak, ...rest }) => rest),
  {
    title: 'Study PPL: Code & Build (Push)',
    icon: '💻',
    description: 'Output-focused deep work: LeetCode DSA, project features, and real-world coding.',
    targetType: 'time',
    targetValue: 90,
    targetUnit: 'min',
    frequency: 'Custom',
    priority: 'High',
    tags: ['Study PPL', 'Coding', 'DSA', 'Output'],
    color: 'blue',
    notesMarkdown: '# 💻 Study Push Protocol (Output)\n- Solve 2-3 LeetCode problems or build 1 project feature\n- Zero passive tutorial watching; pure hands-on implementation\n- Commit code to GitHub before ending block\n',
  },
  {
    title: 'Study PPL: Learn & Absorb (Pull)',
    icon: '📚',
    description: 'Input-focused study: Video lectures, documentation deep dive, and technical book chapters.',
    targetType: 'time',
    targetValue: 60,
    targetUnit: 'min',
    frequency: 'Custom',
    priority: 'High',
    tags: ['Study PPL', 'Learn', 'Reading', 'Course'],
    color: 'teal',
    notesMarkdown: '# 📚 Study Pull Protocol (Input)\n- Watch 1 deep-dive video module or read 1 technical chapter\n- Synthesize key principles in Notion notes\n- Summarize the architecture or algorithm in your own words\n',
  },
  {
    title: 'Study PPL: Revise Foundations (Legs)',
    icon: '🧠',
    description: 'Foundation review: OS, DBMS, Computer Networks, and active recall flashcards.',
    targetType: 'time',
    targetValue: 45,
    targetUnit: 'min',
    frequency: 'Custom',
    priority: 'High',
    tags: ['Study PPL', 'Foundations', 'Revision', 'Core CS'],
    color: 'purple',
    notesMarkdown: '# 🧠 Study Legs Protocol (Foundations)\n- Spaced repetition flashcards (Anki / Notion)\n- Review past mistakes, formula cheat sheets, and PYQs\n- Re-derive key algorithms without notes\n',
  },
  {
    title: 'Gym & Workout (Push/Pull/Legs)',
    icon: '🏋️',
    description: 'Resistance training schedule: Mon Push, Tue Pull, Wed Rest, Thu Legs, Fri Upper Pump, Sat & Sun Rest.',
    targetType: 'time',
    targetValue: 60,
    targetUnit: 'min',
    frequency: '4x/Week',
    priority: 'High',
    tags: ['Gym', 'PPL Split', 'Strength', 'Hypertrophy'],
    color: 'orange',
    notesMarkdown: '# 🏋️ Gym Schedule (Wed & Sat Rest)\n- Mon: Push (Chest, Triceps, Front Delt)\n- Tue: Pull (Back, Biceps, Lateral Delt)\n- Wed: Rest & Active Recovery\n- Thu: Legs (Squats, RDLs, Quads, Hamstrings)\n- Fri: Upper Body Hypertrophy\n- Sat & Sun: Rest & Tissue Repair\n',
  },
  {
    title: 'Phone-Free Mornings & Nights',
    icon: '📵',
    description: 'No phone during first 1 hour AM and last 1 hour before sleep. Charge phone outside bedroom overnight.',
    targetType: 'boolean',
    targetValue: 1,
    targetUnit: 'check',
    frequency: 'Daily',
    priority: 'High',
    tags: ['Digital Detox', 'Sleep', 'Morning', 'Focus'],
    color: 'purple',
    notesMarkdown: '# 📵 Phone-Free Morning & Night Protocol\n- Morning (First 1 Hour): Wake up, hydrate 500ml, prepare top 3 priorities before touching device.\n- Night (Last 1 Hour): Turn on bedtime mode at 10 PM. Charge phone outside bedroom.\n- Bonus: Turn accessibility color filter to Grayscale to remove dopamine triggers.\n',
  },
  {
    title: 'Water First & Hydrate (Flush Toxins)',
    icon: '💧',
    description: 'Drink 500ml water first thing upon waking, reaching 3,000ml total daily.',
    targetType: 'count',
    targetValue: 3000,
    targetUnit: 'ml',
    frequency: 'Daily',
    priority: 'Medium',
    tags: ['Health', 'Hydration', 'Morning'],
    color: 'teal',
  }
];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  isOpen,
  onClose,
  onAddHabit,
}) => {
  const [tab, setTab] = useState<'custom' | 'templates'>('templates');
  const [templateCategory, setTemplateCategory] = useState<'all' | 'sem5-indoor' | 'sem5-outdoor' | 'study-ppl' | 'foundations'>('all');

  // Custom habit state
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('📖');
  const [description, setDescription] = useState('');
  const [targetType, setTargetType] = useState<TargetType>('time');
  const [targetValue, setTargetValue] = useState<number>(30);
  const [targetUnit, setTargetUnit] = useState<string>('min');
  const [frequency, setFrequency] = useState<'Daily' | '5x/Week' | 'Weekly'>('Daily');
  const [priority, setPriority] = useState<Priority>('High');
  const [tagsInput, setTagsInput] = useState('Reading, Routine');

  if (!isOpen) return null;

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      title: title.trim(),
      icon,
      description: description.trim() || `Daily dedicated ${title}`,
      targetType,
      targetValue: Number(targetValue) || 30,
      targetUnit: targetUnit.trim() || (targetType === 'time' ? 'min' : 'units'),
      frequency,
      priority,
      tags: tags.length > 0 ? tags : ['Habit'],
      color: 'blue',
      history: {},
      streak: 0,
      longestStreak: 0,
      createdAt: getTodayISO()
    };

    onAddHabit(newHabit);
    onClose();
  };

  const handleSelectTemplate = (template: typeof TEMPLATE_PRESETS[0]) => {
    const newHabit: Habit = {
      ...template,
      id: `habit-${Date.now()}`,
      history: {},
      streak: 0,
      longestStreak: 0,
      createdAt: getTodayISO()
    };
    onAddHabit(newHabit);
    onClose();
  };

  const icons = ['📖', '🏋️', '🏃', '📚', '🧘', '🎧', '💪', '⚡', '🏆', '🎯', '✨', '📝'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1f1f1f] border border-[#ececeb] dark:border-stone-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-[#ececeb] dark:border-stone-800 flex items-center justify-between bg-[#f7f7f5] dark:bg-[#191919]">
          <div className="flex items-center gap-2">
            <span className="text-xl">✨</span>
            <div>
              <h3 className="font-bold text-sm text-[#37352f] dark:text-stone-100">
                Add Habit & Routine
              </h3>
              <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400">
                Reading, Gym & deliberate lifestyle routines
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-[#37352f]/40 hover:text-[#37352f] dark:hover:text-stone-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-4 pt-3 flex items-center gap-2 border-b border-[#ececeb] dark:border-stone-800 bg-[#f7f7f5]/40">
          <button
            onClick={() => setTab('templates')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
              tab === 'templates'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                : 'border-transparent text-[#37352f]/60 hover:text-[#37352f] dark:hover:text-stone-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Reading & Gym Templates</span>
          </button>
          <button
            onClick={() => setTab('custom')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
              tab === 'custom'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                : 'border-transparent text-[#37352f]/60 hover:text-[#37352f] dark:hover:text-stone-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Custom Habit</span>
          </button>
        </div>

        {/* Tab 1: Templates List */}
        {tab === 'templates' && (
          <div className="p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#ececeb] dark:border-stone-800">
              <button
                type="button"
                onClick={() => setTemplateCategory('all')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  templateCategory === 'all'
                    ? 'bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f]'
                    : 'bg-[#efefed] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                All ({TEMPLATE_PRESETS.length})
              </button>
              <button
                type="button"
                onClick={() => setTemplateCategory('sem5-indoor')}
                className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                  templateCategory === 'sem5-indoor'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100'
                }`}
              >
                <span>🏠 Sem 5 Indoor (Skills + Marks)</span>
              </button>
              <button
                type="button"
                onClick={() => setTemplateCategory('sem5-outdoor')}
                className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                  templateCategory === 'sem5-outdoor'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                }`}
              >
                <span>🌳 Sem 5 Outdoor (Health + Network)</span>
              </button>
              <button
                type="button"
                onClick={() => setTemplateCategory('study-ppl')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  templateCategory === 'study-ppl'
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100'
                }`}
              >
                📚 Study PPL Split
              </button>
              <button
                type="button"
                onClick={() => setTemplateCategory('foundations')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  templateCategory === 'foundations'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100'
                }`}
              >
                ⚡ Health & Detox
              </button>
            </div>

            <p className="text-xs text-[#37352f]/60">
              Select any curated routine to instantly add it to your Notion workspace:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {TEMPLATE_PRESETS.filter((tmpl) => {
                if (templateCategory === 'all') return true;
                if (templateCategory === 'sem5-indoor') return tmpl.tags.includes('Indoor') || tmpl.tags.includes('Deep Work') || tmpl.tags.includes('IoT');
                if (templateCategory === 'sem5-outdoor') return tmpl.tags.includes('Outdoor') || tmpl.tags.includes('Sports');
                if (templateCategory === 'study-ppl') return tmpl.tags.includes('Study PPL');
                if (templateCategory === 'foundations') return tmpl.tags.includes('Health') || tmpl.tags.includes('Digital Detox');
                return true;
              }).map((tmpl, idx) => {
                const priorityStyle = getPriorityColorClasses(tmpl.priority);

                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectTemplate(tmpl)}
                    className="p-3 bg-white dark:bg-stone-900/60 rounded-lg border border-[#ececeb] dark:border-stone-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xs cursor-pointer transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-xl">{tmpl.icon}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded border font-medium ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
                          {tmpl.priority} Priority
                        </span>
                      </div>
                      <h4 className="font-semibold text-xs text-[#37352f] dark:text-stone-100">
                        {tmpl.title}
                      </h4>
                      <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mt-1 line-clamp-2">
                        {tmpl.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#ececeb] dark:border-stone-800 flex items-center justify-between text-[11px] font-mono text-[#37352f]/70 dark:text-stone-400">
                      <span>🎯 {tmpl.targetValue} {tmpl.targetUnit} ({tmpl.frequency})</span>
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">+ Add</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Custom Habit Form */}
        {tab === 'custom' && (
          <form onSubmit={handleCreateCustom} className="p-4 space-y-4 text-xs">
            {/* Title & Icon */}
            <div className="space-y-1.5">
              <label className="block font-medium text-[#37352f] dark:text-stone-300">
                Habit Title
              </label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
                  {icons.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setIcon(emoji)}
                      className={`w-7 h-7 rounded text-base flex items-center justify-center transition-transform ${
                        icon === emoji
                          ? 'bg-blue-100 dark:bg-blue-950 ring-2 ring-blue-500 scale-105'
                          : 'hover:bg-[#efefed] dark:hover:bg-stone-800'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                required
                placeholder="e.g. Read 20 pages of Psychology"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Priority & Frequency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Priority Level
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Frequency Target
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                >
                  <option value="Daily">Daily (7 days / week)</option>
                  <option value="5x/Week">5x / Week</option>
                  <option value="Weekly">Weekly (1 day / week)</option>
                </select>
              </div>
            </div>

            {/* Target Value & Unit */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Target Type
                </label>
                <select
                  value={targetType}
                  onChange={(e) => {
                    const t = e.target.value as TargetType;
                    setTargetType(t);
                    if (t === 'time') setTargetUnit('min');
                    else if (t === 'count') setTargetUnit('pages');
                    else setTargetUnit('done');
                  }}
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                >
                  <option value="time">Time (Minutes)</option>
                  <option value="count">Count (Pages / Sets)</option>
                  <option value="boolean">Checkmark</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Daily Goal Amount
                </label>
                <input
                  type="number"
                  min={1}
                  value={targetValue}
                  onChange={(e) => setTargetValue(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Unit
                </label>
                <input
                  type="text"
                  value={targetUnit}
                  onChange={(e) => setTargetUnit(e.target.value)}
                  placeholder="min, pages, sets"
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                />
              </div>
            </div>

            {/* Description & Tags */}
            <div className="space-y-3">
              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Description / Specific Intent
                </label>
                <input
                  type="text"
                  placeholder="e.g. Read 30 minutes before bed without screens"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-[#37352f]/70 dark:text-stone-300 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Reading, Health, NightRoutine"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full px-3 py-2 bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-100 outline-hidden"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#ececeb] dark:border-stone-800">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-[#37352f]/70 dark:text-stone-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 shadow-2xs"
              >
                Create Habit
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
