import React, { useState, useEffect } from 'react';
import { Habit, HabitReminder } from '../types';
import { getTodayISO } from '../utils/dates';
import { getDailyTargetProgress } from '../utils/formulas';
import { 
  Sliders, 
  Bell, 
  Sparkles, 
  Check, 
  Plus, 
  Minus, 
  Trash2, 
  Volume2, 
  Play, 
  RotateCcw,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface HabitConsoleViewProps {
  habits: Habit[];
  onUpdateDailyValue: (habitId: string, dateStr: string, newValue: number) => void;
  onToggleDay: (habitId: string, dateStr: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onAddHabit: (newHabit: Habit) => void;
  onTestNotification?: (title: string, message: string) => void;
  reminders?: HabitReminder[];
  onUpdateReminders?: (reminders: HabitReminder[]) => void;
  onNavigateToGym?: () => void;
}

export const HabitConsoleView: React.FC<HabitConsoleViewProps> = ({
  habits,
  onUpdateDailyValue,
  onToggleDay,
  onDeleteHabit,
  onAddHabit,
  onTestNotification,
  reminders = [],
  onUpdateReminders,
  onNavigateToGym,
}) => {
  const todayStr = getTodayISO();

  // Local state for reminder config per habit: { [habitId]: { time: string, enabled: boolean } }
  const [habitReminderConfig, setHabitReminderConfig] = useState<Record<string, { time: string; enabled: boolean }>>(() => {
    const map: Record<string, { time: string; enabled: boolean }> = {};
    // Seed sensible defaults based on habit type or existing reminder
    habits.forEach((h, idx) => {
      const linked = reminders.find(r => r.habitId === h.id);
      if (linked) {
        map[h.id] = { time: linked.time, enabled: linked.enabled };
      } else {
        const defaultTimes = ['06:00', '06:30', '09:00', '17:00', '19:00', '20:00', '21:30'];
        map[h.id] = {
          time: defaultTimes[idx % defaultTimes.length],
          enabled: idx < 4
        };
      }
    });
    return map;
  });

  // Local in-app toasts
  const [toasts, setToasts] = useState<{ id: string; title: string; body: string }[]>([]);

  // Add Habit Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Productivity');
  const [newHasGoal, setNewHasGoal] = useState(true);
  const [newGoalVal, setNewGoalVal] = useState(30);
  const [newGoalUnit, setNewGoalUnit] = useState('minutes');
  const [newReminderTime, setNewReminderTime] = useState('08:00');
  const [newArmed, setNewArmed] = useState(true);

  // Armed count
  const armedCount = (Object.values(habitReminderConfig) as { time: string; enabled: boolean }[]).filter(c => c.enabled).length;

  const showToast = (title: string, body: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, title, body }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5500);
  };

  const handleTestReminder = (habit: Habit) => {
    const cfg = habitReminderConfig[habit.id] || { time: '08:00', enabled: true };
    const title = `(Test) ${habit.title}`;
    const body = `Time to log: ${habit.title} ${
      habit.targetValue > 0 ? `— goal ${habit.targetValue} ${habit.targetUnit}` : ''
    }`;

    if (onTestNotification) {
      onTestNotification(title, body);
    }
    showToast(title, body);

    // Audio cue
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  };

  const handleToggleArm = (habitId: string, enabled: boolean) => {
    setHabitReminderConfig(prev => ({
      ...prev,
      [habitId]: {
        ...(prev[habitId] || { time: '08:00' }),
        enabled
      }
    }));
  };

  const handleTimeChange = (habitId: string, time: string) => {
    setHabitReminderConfig(prev => ({
      ...prev,
      [habitId]: {
        ...(prev[habitId] || { enabled: true }),
        time
      }
    }));
  };

  const formatTime12 = (hhmm: string = '08:00') => {
    const [hStr, mStr] = hhmm.split(':');
    const h = parseInt(hStr, 10) || 0;
    const m = parseInt(mStr, 10) || 0;
    const period = h >= 12 ? 'PM' : 'AM';
    let h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
  };

  // Determine step based on target unit and value
  const getStep = (habit: Habit) => {
    if (habit.targetUnit.toLowerCase().includes('liter') || habit.targetUnit.toLowerCase() === 'l') {
      return 0.25;
    }
    if (habit.targetType === 'time' || habit.targetUnit.includes('min')) {
      if (habit.targetValue >= 60) return 10;
      if (habit.targetValue >= 30) return 5;
      return 5;
    }
    return 1;
  };

  const handleStep = (habit: Habit, dir: 'inc' | 'dec') => {
    const progress = getDailyTargetProgress(habit, todayStr);
    const step = getStep(habit);
    const current = progress.currentValue;
    const nextVal = dir === 'inc' ? current + step : Math.max(0, current - step);
    const rounded = Math.round(nextVal * 100) / 100;
    onUpdateDailyValue(habit.id, todayStr, rounded);

    if (dir === 'inc' && rounded >= habit.targetValue && current < habit.targetValue) {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 }
      });
    }
  };

  const handleSaveNewHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      title: newName.trim(),
      icon: newCat.toLowerCase().includes('fit') || newCat.toLowerCase().includes('gym') ? '🏋️' : '🎯',
      description: `Tracked in Habit Console under ${newCat}`,
      targetType: newHasGoal ? (newGoalUnit.includes('min') ? 'time' : 'count') : 'boolean',
      targetValue: newHasGoal ? Number(newGoalVal) || 1 : 1,
      targetUnit: newHasGoal ? newGoalUnit : 'session',
      frequency: 'Daily',
      priority: 'Medium',
      tags: [newCat.trim() || 'Habit'],
      color: 'blue',
      history: {
        [todayStr]: {
          completed: false,
          value: 0,
          timestamp: Date.now()
        }
      },
      streak: 0,
      longestStreak: 0,
      createdAt: new Date().toISOString()
    };

    onAddHabit(newHabit);
    setHabitReminderConfig(prev => ({
      ...prev,
      [newHabit.id]: {
        time: newReminderTime,
        enabled: newArmed
      }
    }));

    setNewName('');
    setShowAddForm(false);
  };

  const activeHabits = habits.filter(h => !h.archived);

  return (
    <div className="w-full min-h-screen bg-[#1C1F22] text-[#F3EFE6] -m-4 sm:-m-8 p-4 sm:p-8 font-sans select-none animate-in fade-in duration-200">
      <div className="max-w-[1080px] mx-auto space-y-7">
        
        {/* Top Header */}
        <header className="flex flex-wrap justify-between items-end gap-4 pb-5 border-b border-[#F3EFE6]/10">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#E8A33D] m-0 mb-1.5 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              <span>Habit Console</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F3EFE6] m-0">
              Today's Dials
            </h1>
          </div>

          <div className="flex flex-col sm:items-end font-mono text-xs text-[#98A1A8]">
            <span>
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
            <span className="text-[#3FA796] font-medium mt-0.5">
              • {armedCount} reminder{armedCount === 1 ? '' : 's'} armed
            </span>
          </div>
        </header>

        {/* Quick Link to 7-Day Gym Split */}
        {onNavigateToGym && (
          <div className="p-3 bg-[#25292D] border border-[#F3EFE6]/10 rounded-xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-base">🏋️</span>
              <span className="font-medium text-[#F3EFE6]">
                Looking for your 7-Day Workout Routine?
              </span>
              <span className="hidden md:inline text-[#98A1A8]">
                Chest & Triceps, Back & Biceps, Shoulders, Legs, and Core Split.
              </span>
            </div>
            <button
              onClick={onNavigateToGym}
              className="px-2.5 py-1 rounded-md bg-[#2C3136] hover:bg-[#353b41] border border-[#F3EFE6]/15 text-[#E8A33D] font-mono text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <span>View 7-Day Split</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Grid of Dials */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeHabits.map((h) => {
            const progress = getDailyTargetProgress(h, todayStr);
            const { currentValue, targetValue, targetUnit, percentage, isCompleted } = progress;
            const hasNumericGoal = h.targetType === 'time' || h.targetType === 'count' || h.targetValue > 1;

            // Needle rotation & gauge dashoffset
            const pClamped = Math.max(0, Math.min(1, percentage / 100));
            const circ = 270.18; // pi * r(86)
            const dashoffset = circ * (1 - pClamped);
            const rotation = (pClamped * 180) - 90;

            // Zone colors
            const zone = percentage >= 100 ? 'zone-teal' : percentage >= 50 ? 'zone-brass' : 'zone-red';
            const strokeColor = percentage >= 100 ? '#3FA796' : percentage >= 50 ? '#E8A33D' : '#D9505C';
            const pctTextColor = percentage >= 100 ? 'text-[#3FA796]' : percentage >= 50 ? 'text-[#E8A33D]' : 'text-[#D9505C]';

            const reminderConfig = habitReminderConfig[h.id] || { time: '08:00', enabled: true };

            return (
              <div
                key={h.id}
                id={`console-card-${h.id}`}
                className="bg-[#25292D] border border-[#F3EFE6]/10 rounded-[14px] p-[18px] pb-4 relative flex flex-col justify-between gap-3 shadow-sm hover:border-[#F3EFE6]/20 transition-all"
              >
                {/* Card Header */}
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#6C747B] block mb-0.5 truncate">
                      {h.tags[0] || 'Habit'}
                    </span>
                    <h3 className="font-semibold text-[17px] leading-tight text-[#F3EFE6] truncate" title={h.title}>
                      {h.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${h.title}"?`)) {
                        onDeleteHabit(h.id);
                      }
                    }}
                    className="text-[#6C747B] hover:text-[#D9505C] hover:bg-[#D9505C]/10 text-lg leading-none p-1 rounded-md transition-colors"
                    title="Delete habit"
                  >
                    ×
                  </button>
                </div>

                {/* Body: Gauge vs Done Toggle */}
                {hasNumericGoal ? (
                  <div className="flex flex-col items-center gap-0.5 -mt-1 relative">
                    {/* Over-badge if > 100% */}
                    {percentage > 100 && (
                      <div className="absolute top-0 right-2 font-mono text-[10px] font-bold bg-[#3FA796] text-[#0f2521] px-1.5 py-0.5 rounded-full">
                        +{Math.round(percentage - 100)}%
                      </div>
                    )}

                    {/* Semicircle SVG Gauge */}
                    <svg className="w-full max-w-[210px] h-auto overflow-visible" viewBox="0 0 200 120">
                      {/* Track background */}
                      <path
                        d="M14 106 A 86 86 0 0 1 186 106"
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="14"
                        strokeLinecap="round"
                      />
                      {/* Active Fill */}
                      <path
                        d="M14 106 A 86 86 0 0 1 186 106"
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={dashoffset}
                        className="transition-all duration-500 ease-out"
                      />
                      {/* Needle */}
                      <g
                        style={{
                          transform: `rotate(${rotation}deg)`,
                          transformOrigin: '100px 106px',
                          transition: 'transform 0.5s cubic-bezier(0.4, 1.4, 0.5, 1)'
                        }}
                      >
                        <line x1="100" y1="106" x2="100" y2="32" stroke="#F3EFE6" strokeWidth="3" strokeLinecap="round" />
                      </g>
                      {/* Pivot Center */}
                      <circle cx="100" cy="106" r="6" fill="#F3EFE6" />
                    </svg>

                    {/* Readout */}
                    <div className="font-mono text-center -mt-9 select-none">
                      <div className={`text-2xl font-bold tracking-tight ${pctTextColor}`}>
                        {Math.round(percentage)}%
                      </div>
                      <div className="text-[11px] text-[#98A1A8] mt-0.5">
                        {currentValue} / {targetValue} {targetUnit}
                      </div>
                    </div>

                    {/* Stepper Controls */}
                    <div className="flex items-center justify-center gap-2 mt-2 select-none">
                      <button
                        onClick={() => handleStep(h, 'dec')}
                        disabled={currentValue <= 0}
                        className="w-[30px] h-[30px] rounded-lg border border-[#F3EFE6]/15 bg-[#2C3136] hover:border-[#E8A33D] hover:text-[#E8A33D] text-[#F3EFE6] font-mono text-base font-bold flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none transition-colors"
                        title="Decrease"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={currentValue}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val >= 0) {
                            onUpdateDailyValue(h.id, todayStr, val);
                          }
                        }}
                        className="w-16 text-center bg-[#140505] text-[#FF4438] border border-[#F3EFE6]/15 rounded-lg py-1.5 px-1 font-mono text-[13px] font-bold outline-hidden focus:border-[#E8A33D]"
                      />
                      <span className="text-[11px] text-[#98A1A8] font-mono">
                        {targetUnit}
                      </span>
                      <button
                        onClick={() => handleStep(h, 'inc')}
                        className="w-[30px] h-[30px] rounded-lg border border-[#F3EFE6]/15 bg-[#2C3136] hover:border-[#E8A33D] hover:text-[#E8A33D] text-[#F3EFE6] font-mono text-base font-bold flex items-center justify-center transition-colors"
                        title="Increase"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Done Toggle for boolean habits */
                  <div className="flex items-center justify-center py-5">
                    <button
                      onClick={() => onToggleDay(h.id, todayStr)}
                      className={`font-semibold text-sm px-6 py-2.5 rounded-full border border-[#F3EFE6]/15 transition-all cursor-pointer ${
                        isCompleted
                          ? 'bg-[#3FA796] border-[#3FA796] text-[#0f2521] font-bold shadow-sm'
                          : 'bg-[#2C3136] text-[#98A1A8] hover:text-[#F3EFE6] hover:border-[#F3EFE6]/30'
                      }`}
                    >
                      {isCompleted ? '✓ Done today' : 'Mark done'}
                    </button>
                  </div>
                )}

                {/* Reminder Row */}
                <div className="flex items-center justify-between gap-2.5 border-t border-[#F3EFE6]/10 pt-3 mt-1 text-xs">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#6C747B] block mb-1">
                      Reminder
                    </span>
                    {/* Glowing Red LED Clock */}
                    <div
                      className={`relative bg-[#140505] border border-black rounded-md px-2 py-1 cursor-pointer select-none group/led ${
                        reminderConfig.enabled ? '' : 'opacity-40'
                      }`}
                      title="Click to set alarm time"
                    >
                      <span
                        className="font-mono text-[14px] font-bold text-[#FF4438] tracking-wider"
                        style={{
                          textShadow: reminderConfig.enabled ? '0 0 6px rgba(255,68,56,0.75)' : 'none'
                        }}
                      >
                        {formatTime12(reminderConfig.time)}
                      </span>
                      <input
                        type="time"
                        value={reminderConfig.time}
                        onChange={(e) => handleTimeChange(h.id, e.target.value)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                    </div>
                  </div>

                  {/* Test Button & Arm Switch */}
                  <div className="flex items-center gap-2 pt-3">
                    <button
                      onClick={() => handleTestReminder(h)}
                      className="bg-transparent border border-[#F3EFE6]/15 hover:border-[#E8A33D] hover:text-[#E8A33D] text-[#6C747B] font-mono text-[10px] tracking-wide uppercase px-2 py-1 rounded-md transition-colors"
                      title="Send test alarm notification"
                    >
                      Test
                    </button>

                    {/* Modern Neon Switch */}
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reminderConfig.enabled}
                        onChange={(e) => handleToggleArm(h.id, e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-[#3a3f44] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#3FA796] peer-checked:after:bg-[#0f2521]"></div>
                    </label>
                  </div>
                </div>
              </div>
            );
          })}

          {/* "+ New Habit" Card / Form */}
          {showAddForm ? (
            <div className="bg-[#25292D] border border-[#E8A33D]/50 rounded-[14px] p-4 flex flex-col gap-3">
              <h3 className="font-bold text-base text-[#F3EFE6] m-0">
                New Habit Dial
              </h3>

              <form onSubmit={handleSaveNewHabit} className="space-y-2.5 text-xs">
                <div>
                  <label className="font-mono text-[10px] tracking-wider uppercase text-[#6C747B] block mb-1">
                    Habit Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Read Machine Learning book"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-[#2C3136] border border-[#F3EFE6]/15 rounded-lg text-[#F3EFE6] px-2.5 py-1.5 text-xs outline-hidden focus:border-[#E8A33D]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-mono text-[10px] tracking-wider uppercase text-[#6C747B] block mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Learning"
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                      className="w-full bg-[#2C3136] border border-[#F3EFE6]/15 rounded-lg text-[#F3EFE6] px-2.5 py-1.5 text-xs outline-hidden focus:border-[#E8A33D]"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] tracking-wider uppercase text-[#6C747B] block mb-1">
                      Reminder
                    </label>
                    <input
                      type="time"
                      value={newReminderTime}
                      onChange={(e) => setNewReminderTime(e.target.value)}
                      className="w-full bg-[#2C3136] border border-[#F3EFE6]/15 rounded-lg text-[#F3EFE6] px-2 py-1 text-xs outline-hidden focus:border-[#E8A33D]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="dial-has-goal"
                    checked={newHasGoal}
                    onChange={(e) => setNewHasGoal(e.target.checked)}
                    className="rounded text-[#E8A33D] focus:ring-0"
                  />
                  <label htmlFor="dial-has-goal" className="font-medium text-xs text-[#F3EFE6] cursor-pointer">
                    Track numeric gauge dial
                  </label>
                </div>

                {newHasGoal && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="font-mono text-[10px] tracking-wider uppercase text-[#6C747B] block mb-1">
                        Daily Target
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={newGoalVal}
                        onChange={(e) => setNewGoalVal(Number(e.target.value))}
                        className="w-full bg-[#2C3136] border border-[#F3EFE6]/15 rounded-lg text-[#F3EFE6] px-2.5 py-1.5 text-xs font-mono outline-hidden focus:border-[#E8A33D]"
                      />
                    </div>
                    <div>
                      <label className="font-mono text-[10px] tracking-wider uppercase text-[#6C747B] block mb-1">
                        Unit
                      </label>
                      <select
                        value={newGoalUnit}
                        onChange={(e) => setNewGoalUnit(e.target.value)}
                        className="w-full bg-[#2C3136] border border-[#F3EFE6]/15 rounded-lg text-[#F3EFE6] px-2.5 py-1.5 text-xs outline-hidden focus:border-[#E8A33D]"
                      >
                        <option value="minutes">minutes</option>
                        <option value="liters">liters</option>
                        <option value="pages">pages</option>
                        <option value="reps">reps</option>
                        <option value="sets">sets</option>
                        <option value="sessions">sessions</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 rounded-lg border border-[#F3EFE6]/15 text-[#98A1A8] hover:text-[#F3EFE6] text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#E8A33D] hover:bg-[#d49232] text-[#241703] text-xs font-bold font-mono transition-colors"
                  >
                    Save Dial
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="border-2 border-dashed border-[#F3EFE6]/15 hover:border-[#E8A33D] hover:text-[#E8A33D] bg-transparent min-h-[220px] rounded-[14px] flex flex-col items-center justify-center gap-2 text-[#6C747B] transition-all cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-full border border-current flex items-center justify-center text-lg font-bold group-hover:scale-110 transition-transform">
                +
              </div>
              <span className="font-semibold text-sm">
                Add New Habit Dial
              </span>
            </button>
          )}
        </div>

        {/* Footnote matching user specification */}
        <div className="mt-8 pt-4 border-t border-[#F3EFE6]/10 font-mono text-[11.5px] text-[#6C747B] leading-relaxed space-y-2">
          <p>
            <b className="text-[#98A1A8]">How reminders work here:</b> each habit's alarm checks locally in your browser. When the clock matches, you will receive an in-app alert plus sound notification.
          </p>
          <p>
            <b className="text-[#98A1A8]">How gauges work:</b> habits with a daily goal get a live semicircle dial — red under 50%, brass 50–99%, teal at goal or beyond. Log progress with the stepper and the needle sweeps immediately. Checkbox-only habits get a simple done/not-done toggle.
          </p>
        </div>
      </div>

      {/* Floating In-App Toasts */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bg-[#2C3136] border border-[#E8A33D] rounded-xl p-3.5 max-w-[320px] shadow-2xl text-xs text-[#F3EFE6] animate-in slide-in-from-bottom-2 duration-200"
          >
            <b className="block text-sm text-[#E8A33D] mb-1 font-semibold">
              {t.title}
            </b>
            <p className="text-[#F3EFE6]/90 leading-snug">
              {t.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
