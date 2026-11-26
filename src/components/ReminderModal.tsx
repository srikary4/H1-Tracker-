import React, { useState, useEffect } from 'react';
import { HabitReminder, Habit } from '../types';
import { 
  Bell, 
  Clock, 
  Check, 
  X, 
  Volume2, 
  VolumeX, 
  AlertCircle, 
  Sparkles, 
  Plus, 
  Trash2, 
  Dumbbell, 
  BookOpen, 
  ShieldCheck, 
  Send,
  Calendar
} from 'lucide-react';
import { 
  getBrowserNotificationPermission, 
  requestBrowserNotificationPermission, 
  triggerNativeNotification, 
  playReminderChime,
  formatTimeDisplay
} from '../utils/notifications';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: HabitReminder[];
  onUpdateReminders: (updated: HabitReminder[]) => void;
  habits: Habit[];
  onTestNotification: (reminder: HabitReminder) => void;
}

const DAYS_OF_WEEK: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[] = [
  'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'
];

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  reminders,
  onUpdateReminders,
  habits,
  onTestNotification,
}) => {
  const [localReminders, setLocalReminders] = useState<HabitReminder[]>(reminders);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');
  const [showAddCustom, setShowAddCustom] = useState<boolean>(false);
  const [testSentMessage, setTestSentMessage] = useState<string | null>(null);

  // Custom reminder form state
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState('12:00');
  const [customHabitId, setCustomHabitId] = useState(habits[0]?.id || '');
  const [customMessage, setCustomMessage] = useState('');

  useEffect(() => {
    setLocalReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    if (isOpen) {
      setPermission(getBrowserNotificationPermission());
    }
  }, [isOpen]);

  // Live clock display
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setCurrentTimeStr(`${hours}:${minutes}:${seconds}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!isOpen) return null;

  const handleRequestPermission = async () => {
    const res = await requestBrowserNotificationPermission();
    setPermission(res);
  };

  const handleToggleReminder = (id: string) => {
    const updated = localReminders.map((r) => 
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    setLocalReminders(updated);
    onUpdateReminders(updated);
  };

  const handleChangeTime = (id: string, time: string) => {
    const updated = localReminders.map((r) => 
      r.id === id ? { ...r, time } : r
    );
    setLocalReminders(updated);
    onUpdateReminders(updated);
  };

  const handleToggleDay = (id: string, day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun') => {
    const updated = localReminders.map((r) => {
      if (r.id !== id) return r;
      const exists = r.days.includes(day);
      const newDays = exists ? r.days.filter((d) => d !== day) : [...r.days, day];
      return { ...r, days: newDays.length > 0 ? newDays : [day] };
    });
    setLocalReminders(updated);
    onUpdateReminders(updated);
  };

  const handleToggleOnlyIfNotLogged = (id: string) => {
    const updated = localReminders.map((r) => 
      r.id === id ? { ...r, onlyIfNotLoggedToday: !r.onlyIfNotLoggedToday } : r
    );
    setLocalReminders(updated);
    onUpdateReminders(updated);
  };

  const handleToggleSound = (id: string) => {
    const updated = localReminders.map((r) => 
      r.id === id ? { ...r, soundEnabled: !r.soundEnabled } : r
    );
    setLocalReminders(updated);
    onUpdateReminders(updated);
  };

  const handleDeleteReminder = (id: string) => {
    const updated = localReminders.filter((r) => r.id !== id);
    setLocalReminders(updated);
    onUpdateReminders(updated);
  };

  const handleAddCustomReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const selectedHabit = habits.find((h) => h.id === customHabitId);
    const newRem: HabitReminder = {
      id: `rem-custom-${Date.now()}`,
      habitType: 'custom',
      habitId: customHabitId || undefined,
      title: customTitle.trim(),
      time: customTime || '12:00',
      enabled: true,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      message: customMessage.trim() || `Time to complete your habit: ${customTitle.trim()}!`,
      onlyIfNotLoggedToday: true,
      soundEnabled: true,
    };

    const updated = [...localReminders, newRem];
    setLocalReminders(updated);
    onUpdateReminders(updated);

    setCustomTitle('');
    setCustomMessage('');
    setShowAddCustom(false);
  };

  const handleTest = (reminder: HabitReminder) => {
    onTestNotification(reminder);
    setTestSentMessage(`Test alert triggered for "${reminder.title}"`);
    setTimeout(() => setTestSentMessage(null), 4000);
  };

  // Quick preset helper
  const setQuickTime = (id: string, time24: string) => {
    handleChangeTime(id, time24);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs select-none">
      <div 
        id="modal-habit-reminders"
        className="bg-white dark:bg-[#191919] w-full max-w-2xl rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-2xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  Habit Reminders & Browser Notifications
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                  Clock: {currentTimeStr}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Schedule timed daily alerts for your Reading and Gym & Workout habits.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Permission Status Banner */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            permission === 'granted'
              ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : permission === 'denied'
              ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              : 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {permission === 'granted' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold">
                  {permission === 'granted' && 'Browser Notifications Active'}
                  {permission === 'default' && 'Browser Notification Permission Needed'}
                  {permission === 'denied' && 'Browser Notifications Blocked'}
                  {permission === 'unsupported' && 'In-App Alerts Mode (API Unsupported)'}
                </h4>
                <p className="text-[11px] opacity-80 mt-0.5">
                  {permission === 'granted' && 'You will receive desktop system notifications even when working in other tabs.'}
                  {permission === 'default' && 'Click Enable Notifications so Chrome/browser can pop up your daily reading and gym alerts.'}
                  {permission === 'denied' && 'Notifications were denied in browser permissions. In-app popups & sound chimes will still trigger.'}
                  {permission === 'unsupported' && 'In-app banners and audio chimes will trigger while the tab is open.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {permission !== 'granted' && permission !== 'unsupported' && (
                <button
                  onClick={handleRequestPermission}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors shadow-2xs"
                >
                  Enable Notifications
                </button>
              )}

              <button
                onClick={() => {
                  playReminderChime();
                  triggerNativeNotification(
                    '🔔 Test Notification',
                    'Reminders are working! You will be notified at your scheduled times.'
                  );
                  setTestSentMessage('Test alert sent! Check your screen & sound.');
                  setTimeout(() => setTestSentMessage(null), 3000);
                }}
                className="px-3 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <Send className="w-3 h-3" />
                <span>Test Alert</span>
              </button>
            </div>
          </div>

          {testSentMessage && (
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg text-xs flex items-center gap-2 animate-in fade-in">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{testSentMessage}</span>
            </div>
          )}

          {/* Reminders List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 font-mono">
                Active Habit Reminders ({localReminders.length})
              </span>

              <button
                onClick={() => setShowAddCustom(!showAddCustom)}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Reminder</span>
              </button>
            </div>

            {/* Add Custom Form */}
            {showAddCustom && (
              <form
                onSubmit={handleAddCustomReminder}
                className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 space-y-3"
              >
                <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200">
                  New Custom Habit Reminder
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                      Reminder Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Afternoon Water & Hydrate"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg outline-hidden text-stone-800 dark:text-stone-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                      Associated Habit
                    </label>
                    <select
                      value={customHabitId}
                      onChange={(e) => setCustomHabitId(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg outline-hidden text-stone-800 dark:text-stone-200"
                    >
                      {habits.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.icon} {h.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                      Alert Time (24h)
                    </label>
                    <input
                      type="time"
                      required
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg outline-hidden text-stone-800 dark:text-stone-200 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                    Notification Message
                  </label>
                  <input
                    type="text"
                    placeholder="Custom alert message..."
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg outline-hidden text-stone-800 dark:text-stone-200"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddCustom(false)}
                    className="px-3 py-1 text-xs text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md shadow-2xs"
                  >
                    Save Reminder
                  </button>
                </div>
              </form>
            )}

            {/* Individual Reminder Cards */}
            {localReminders.map((rem) => {
              const isReading = rem.habitType === 'reading';
              const isGym = rem.habitType === 'gym';

              return (
                <div
                  key={rem.id}
                  className={`p-4 rounded-xl border transition-all ${
                    rem.enabled
                      ? 'bg-white dark:bg-[#202020] border-stone-200 dark:border-stone-700 shadow-xs'
                      : 'bg-stone-50 dark:bg-stone-900/50 border-stone-200 dark:border-stone-800 opacity-60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg ${
                        isGym 
                          ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400' 
                          : isReading 
                          ? 'bg-purple-100 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400'
                          : 'bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400'
                      }`}>
                        {isGym ? <Dumbbell className="w-4 h-4" /> : isReading ? <BookOpen className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                            {rem.title}
                          </h4>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono font-bold ${
                            rem.enabled
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                              : 'bg-stone-200 dark:bg-stone-800 text-stone-500'
                          }`}>
                            {formatTimeDisplay(rem.time)}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate max-w-sm mt-0.5">
                          {rem.message}
                        </p>
                      </div>
                    </div>

                    {/* Enable Toggle & Test */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleTest(rem)}
                        className="px-2.5 py-1 text-[11px] bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 rounded-md font-medium flex items-center gap-1 transition-colors"
                        title="Test trigger this reminder immediately"
                      >
                        <Send className="w-3 h-3" />
                        <span>Test</span>
                      </button>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rem.enabled}
                          onChange={() => handleToggleReminder(rem.id)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-stone-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>

                  {/* Settings Controls */}
                  <div className="pt-3 space-y-3">
                    {/* Time Input & Presets */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-stone-400" />
                          <span>Alert Time:</span>
                        </label>
                        <input
                          type="time"
                          value={rem.time}
                          onChange={(e) => handleChangeTime(rem.id, e.target.value)}
                          className="px-2 py-1 text-xs bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-md font-mono font-bold text-stone-800 dark:text-stone-200 outline-hidden"
                        />
                      </div>

                      {/* Quick presets */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-stone-400 font-mono">Quick:</span>
                        {(isGym 
                          ? ['06:30', '17:00', '17:30', '18:30'] 
                          : ['07:30', '08:30', '13:00', '21:30']
                        ).map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setQuickTime(rem.id, preset)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                              rem.time === preset
                                ? 'bg-blue-600 text-white font-bold'
                                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                            }`}
                          >
                            {formatTimeDisplay(preset).split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Active Days Selector */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-stone-600 dark:text-stone-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        <span>Repeat Days:</span>
                      </span>

                      <div className="flex items-center gap-1">
                        {DAYS_OF_WEEK.map((day) => {
                          const isActive = rem.days.includes(day);
                          return (
                            <button
                              key={day}
                              onClick={() => handleToggleDay(rem.id, day)}
                              className={`w-6 h-6 rounded-md text-[10px] font-bold font-mono transition-colors ${
                                isActive
                                  ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                                  : 'bg-stone-100 dark:bg-stone-800 text-stone-400 border border-transparent'
                              }`}
                            >
                              {day[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Checkbox Options */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[11px] text-stone-600 dark:text-stone-400">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rem.onlyIfNotLoggedToday}
                          onChange={() => handleToggleOnlyIfNotLogged(rem.id)}
                          className="rounded border-stone-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer"
                        />
                        <span>Only remind if not yet logged today</span>
                      </label>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleSound(rem.id)}
                          className="flex items-center gap-1 text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
                        >
                          {rem.soundEnabled ? (
                            <>
                              <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                              <span className="text-[10px]">Chime On</span>
                            </>
                          ) : (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Muted</span>
                            </>
                          )}
                        </button>

                        {rem.habitType === 'custom' && (
                          <button
                            onClick={() => handleDeleteReminder(rem.id)}
                            className="p-1 text-stone-400 hover:text-rose-600 transition-colors"
                            title="Delete reminder"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-900/40">
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            💡 Reminders check every minute. Keep this tab open or pinned in the browser.
          </p>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f] rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
