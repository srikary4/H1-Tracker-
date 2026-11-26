import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  Archive, 
  RotateCcw, 
  Check, 
  AlertTriangle, 
  Clock, 
  Sun, 
  Moon, 
  RefreshCw, 
  Sparkles,
  Inbox,
  ArrowUpRight,
  Trash2
} from 'lucide-react';
import { Habit, WorkspaceSettings } from '../types';
import { 
  getDaysSinceLastActive, 
  getHabitLastActiveDate, 
  runAutoArchive, 
  restoreHabits, 
  restoreAllHabits, 
  resetHabitStreaks 
} from '../utils/archiveUtils';

interface WorkspaceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: WorkspaceSettings;
  onUpdateSettings: (newSettings: Partial<WorkspaceSettings>) => void;
  habits: Habit[];
  onUpdateHabits: (habits: Habit[]) => void;
  onResetWorkspace: () => void;
}

const EMOJI_OPTIONS = ['📚', '⚡', '🏋️', '🎯', '🧠', '🏃', '💧', '🥗', '🧘', '🔥', '📈', '✨', '💻', '🚀'];

export const WorkspaceSettingsModal: React.FC<WorkspaceSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  habits,
  onUpdateHabits,
  onResetWorkspace,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'autoArchive' | 'reset'>('autoArchive');
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [confirmResetStreaks, setConfirmResetStreaks] = useState(false);
  const [confirmResetWorkspace, setConfirmResetWorkspace] = useState(false);

  if (!isOpen) return null;

  const autoArchiveEnabled = settings.autoArchiveInactiveHabits ?? false;
  const autoArchiveDays = settings.autoArchiveDays ?? 30;

  const activeHabits = habits.filter((h) => !h.archived);
  const archivedHabits = habits.filter((h) => h.archived);

  // Inactive habits eligible for archive
  const inactiveEligibleHabits = activeHabits.filter((h) => getDaysSinceLastActive(h) > autoArchiveDays);

  const handleToggleAutoArchive = (enabled: boolean) => {
    onUpdateSettings({ autoArchiveInactiveHabits: enabled });
    if (enabled) {
      // Auto-run archive immediately when enabled
      const { updatedHabits, newlyArchivedCount } = runAutoArchive(habits, autoArchiveDays);
      if (newlyArchivedCount > 0) {
        onUpdateHabits(updatedHabits);
        setScanResult(`Auto-archive enabled: ${newlyArchivedCount} inactive habit(s) moved to archive.`);
      } else {
        setScanResult('Auto-archive enabled: All habits currently have recent activity.');
      }
    } else {
      setScanResult('Auto-archive disabled.');
    }
  };

  const handleRunManualScan = () => {
    const { updatedHabits, newlyArchivedCount } = runAutoArchive(habits, autoArchiveDays);
    if (newlyArchivedCount > 0) {
      onUpdateHabits(updatedHabits);
      setScanResult(`Auto-archive scan completed: ${newlyArchivedCount} habit(s) archived.`);
    } else {
      setScanResult(`Scan completed: All ${activeHabits.length} active habits have activity logged within ${autoArchiveDays} days.`);
    }
  };

  const handleRestoreHabit = (habitId: string) => {
    const updated = restoreHabits(habits, [habitId]);
    onUpdateHabits(updated);
    setScanResult('Habit restored to active dashboard.');
  };

  const handleRestoreAll = () => {
    const updated = restoreAllHabits(habits);
    onUpdateHabits(updated);
    setScanResult(`Restored all ${archivedHabits.length} archived habits.`);
  };

  const handlePermanentlyDeleteHabit = (habitId: string) => {
    if (window.confirm('Permanently delete this archived habit? This cannot be undone.')) {
      const updated = habits.filter((h) => h.id !== habitId);
      onUpdateHabits(updated);
    }
  };

  const handleExecuteResetStreaks = () => {
    const updated = resetHabitStreaks(habits);
    onUpdateHabits(updated);
    setConfirmResetStreaks(false);
    setScanResult('All habit streaks and completion records have been reset to 0.');
  };

  const handleExecuteResetWorkspace = () => {
    onResetWorkspace();
    setConfirmResetWorkspace(false);
    setScanResult('Entire workspace has been reset to factory defaults.');
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-[#202020] w-full max-w-2xl rounded-xl border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-[#ececeb] dark:border-[#2e2e2e] flex items-center justify-between bg-[#fbfbfa] dark:bg-[#252525]">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-[#efefed] dark:bg-stone-800 rounded-md text-[#37352f] dark:text-stone-200">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#37352f] dark:text-stone-100">
                Workspace Settings & Maintenance
              </h2>
              <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400">
                Configure auto-archive rules, preferences, and reset controls
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-md text-[#37352f]/60 dark:text-stone-400 hover:bg-[#efefed] dark:hover:bg-stone-800 hover:text-[#37352f] dark:hover:text-stone-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 py-2 border-b border-[#ececeb] dark:border-[#2e2e2e] bg-[#fafafa] dark:bg-[#1f1f1f] text-xs">
          <button
            onClick={() => setActiveTab('autoArchive')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === 'autoArchive'
                ? 'bg-white dark:bg-[#2a2a2a] text-blue-600 dark:text-blue-400 shadow-2xs border border-[#ececeb] dark:border-[#333]'
                : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Auto-Archive ({archivedHabits.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === 'general'
                ? 'bg-white dark:bg-[#2a2a2a] text-blue-600 dark:text-blue-400 shadow-2xs border border-[#ececeb] dark:border-[#333]'
                : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>General & Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('reset')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === 'reset'
                ? 'bg-white dark:bg-[#2a2a2a] text-rose-600 dark:text-rose-400 shadow-2xs border border-[#ececeb] dark:border-[#333]'
                : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Features</span>
          </button>
        </div>

        {/* Status Notification */}
        {scanResult && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-xs text-blue-800 dark:text-blue-200 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              {scanResult}
            </span>
            <button
              onClick={() => setScanResult(null)}
              className="text-blue-500 hover:text-blue-700 text-[11px] ml-2 font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* TAB 1: AUTO-ARCHIVE */}
          {activeTab === 'autoArchive' && (
            <div className="space-y-4">
              {/* Primary Toggle Card */}
              <div className="p-4 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Archive className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="font-semibold text-sm text-[#37352f] dark:text-stone-100">
                        Enable Auto-Archive for Inactive Habits
                      </span>
                      {autoArchiveEnabled ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                          Active
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="text-[#37352f]/70 dark:text-stone-400 leading-relaxed text-[11px]">
                      Automatically archives habits that have not been logged for more than 30 days to keep your active dashboard clean, focused, and free of clutter. Historical logs are fully preserved.
                    </p>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={autoArchiveEnabled}
                      onChange={(e) => handleToggleAutoArchive(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-stone-200 peer-focus:outline-hidden rounded-full peer dark:bg-stone-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-stone-600 peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Threshold Setting */}
                <div className="pt-2 border-t border-[#ececeb] dark:border-[#2e2e2e] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[#37352f] dark:text-stone-300 font-medium">
                    <Clock className="w-3.5 h-3.5 text-stone-500" />
                    <span>Inactivity threshold before archiving:</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[14, 30, 60, 90].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ autoArchiveDays: days });
                          setScanResult(`Inactivity threshold updated to ${days} days.`);
                        }}
                        className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                          autoArchiveDays === days
                            ? 'bg-blue-600 text-white font-semibold'
                            : 'bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 text-[#37352f] dark:text-stone-300 hover:bg-[#efefed] dark:hover:bg-stone-700'
                        }`}
                      >
                        {days} Days {days === 30 && '(Default)'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status & Manual Action */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e]">
                  <span className="text-[10px] text-[#37352f]/50 dark:text-stone-400 uppercase font-mono block">
                    Active Habits
                  </span>
                  <span className="text-base font-bold text-[#37352f] dark:text-stone-100 font-mono">
                    {activeHabits.length}
                  </span>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Visible on dashboard
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e]">
                  <span className="text-[10px] text-[#37352f]/50 dark:text-stone-400 uppercase font-mono block">
                    Dormant (&gt;{autoArchiveDays}d)
                  </span>
                  <span className={`text-base font-bold font-mono ${inactiveEligibleHabits.length > 0 ? 'text-amber-600' : 'text-stone-400'}`}>
                    {inactiveEligibleHabits.length}
                  </span>
                  <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                    Eligible for auto-archive
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e]">
                  <span className="text-[10px] text-[#37352f]/50 dark:text-stone-400 uppercase font-mono block">
                    Archived Habits
                  </span>
                  <span className="text-base font-bold text-blue-600 dark:text-blue-400 font-mono">
                    {archivedHabits.length}
                  </span>
                  <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-0.5">
                    Hidden from active view
                  </p>
                </div>
              </div>

              {/* Manual Trigger Button */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
                <div className="space-y-0.5">
                  <span className="font-semibold text-blue-900 dark:text-blue-200">
                    Run Auto-Archive Scan
                  </span>
                  <p className="text-[11px] text-blue-700/70 dark:text-blue-300/70">
                    Immediately checks all habits and archives any inactive for &gt;{autoArchiveDays} days.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRunManualScan}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium text-xs shadow-2xs transition-colors shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Scan & Archive</span>
                </button>
              </div>

              {/* Archived Habits List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#37352f] dark:text-stone-200 flex items-center gap-1.5">
                    <Inbox className="w-3.5 h-3.5 text-stone-500" />
                    Archived Habits ({archivedHabits.length})
                  </span>

                  {archivedHabits.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRestoreAll}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
                    >
                      <ArrowUpRight className="w-3 h-3" />
                      Restore All
                    </button>
                  )}
                </div>

                {archivedHabits.length === 0 ? (
                  <div className="p-6 text-center rounded-lg border border-dashed border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f]/50 dark:text-stone-400">
                    <Check className="w-5 h-5 mx-auto mb-1 text-emerald-600 dark:text-emerald-400" />
                    <p className="font-medium text-xs text-[#37352f] dark:text-stone-300">
                      No Archived Habits
                    </p>
                    <p className="text-[11px] mt-0.5">
                      All your habits are currently active and displaying on your dashboard.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {archivedHabits.map((habit) => {
                      const daysInactive = getDaysSinceLastActive(habit);
                      const lastActiveStr = getHabitLastActiveDate(habit);
                      return (
                        <div
                          key={habit.id}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-base">{habit.icon}</span>
                            <div className="min-w-0">
                              <p className="font-medium text-xs text-[#37352f] dark:text-stone-200 truncate">
                                {habit.title}
                              </p>
                              <p className="text-[10px] text-[#37352f]/50 dark:text-stone-400 font-mono">
                                Last logged: {lastActiveStr} ({daysInactive}d ago) • Streak: {habit.streak}d
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleRestoreHabit(habit.id)}
                              className="px-2.5 py-1 bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded text-[11px] font-medium transition-colors"
                            >
                              Restore
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePermanentlyDeleteHabit(habit.id)}
                              className="p-1 text-stone-400 hover:text-rose-600 rounded transition-colors"
                              title="Delete permanently"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: GENERAL SETTINGS */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-xs text-[#37352f] dark:text-stone-200">
                  Workspace Title
                </label>
                <input
                  type="text"
                  value={settings.workspaceTitle}
                  onChange={(e) => onUpdateSettings({ workspaceTitle: e.target.value })}
                  placeholder="e.g. Habit OS & Analytics"
                  className="w-full px-3 py-1.5 rounded-md border border-[#ececeb] dark:border-[#2e2e2e] bg-white dark:bg-[#191919] text-[#37352f] dark:text-stone-200 outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-xs text-[#37352f] dark:text-stone-200">
                  Display / User Name
                </label>
                <input
                  type="text"
                  value={settings.userName}
                  onChange={(e) => onUpdateSettings({ userName: e.target.value })}
                  placeholder="e.g. Srikar"
                  className="w-full px-3 py-1.5 rounded-md border border-[#ececeb] dark:border-[#2e2e2e] bg-white dark:bg-[#191919] text-[#37352f] dark:text-stone-200 outline-hidden focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-xs text-[#37352f] dark:text-stone-200">
                  Workspace Page Icon
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => onUpdateSettings({ pageIcon: emoji })}
                      className={`w-8 h-8 rounded-md flex items-center justify-center text-sm transition-transform ${
                        settings.pageIcon === emoji
                          ? 'bg-blue-100 dark:bg-blue-950/60 border border-blue-400 scale-110'
                          : 'bg-[#f7f7f5] dark:bg-stone-800 hover:bg-[#efefed] dark:hover:bg-stone-700'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="font-semibold text-[#37352f] dark:text-stone-200 flex items-center gap-1.5">
                    {settings.darkMode ? <Moon className="w-3.5 h-3.5 text-blue-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                    Workspace Appearance
                  </span>
                  <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400">
                    Switch between Notion crisp light theme and obsidian dark mode.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
                  className="px-3 py-1.5 rounded-md bg-white dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 text-xs font-medium hover:bg-[#efefed] dark:hover:bg-stone-700 transition-colors"
                >
                  {settings.darkMode ? 'Switch to Light' : 'Switch to Dark'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: RESET FEATURES */}
          {activeTab === 'reset' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-1">
                <span className="font-semibold text-xs text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Workspace Reset & Maintenance Options
                </span>
                <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 leading-relaxed">
                  Use these options to reset streaks after a break or restart your habit tracking cycle cleanly.
                </p>
              </div>

              {/* Reset 1: Reset Habit Streaks Only */}
              <div className="p-3.5 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] space-y-2.5">
                <div className="space-y-0.5">
                  <span className="font-semibold text-xs text-[#37352f] dark:text-stone-100 flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
                    Reset All Habit Streaks & Progress
                  </span>
                  <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 leading-relaxed">
                    Resets all habit streaks and past completion records back to zero. Your habit names, tags, goals, and customized notes are preserved.
                  </p>
                </div>

                {!confirmResetStreaks ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetStreaks(true)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md font-medium text-xs transition-colors"
                  >
                    Reset All Habit Streaks to 0
                  </button>
                ) : (
                  <div className="flex items-center gap-2 p-2 rounded bg-amber-100/60 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800">
                    <span className="text-[11px] font-medium text-amber-900 dark:text-amber-200">
                      Are you sure? This zeroes all completion history.
                    </span>
                    <button
                      type="button"
                      onClick={handleExecuteResetStreaks}
                      className="px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded text-[11px] font-bold"
                    >
                      Yes, Reset Streaks
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetStreaks(false)}
                      className="px-2 py-1 text-stone-600 dark:text-stone-400 text-[11px]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Reset 2: Unarchive All */}
              <div className="p-3.5 rounded-lg bg-[#fbfbfa] dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] space-y-2">
                <div className="space-y-0.5">
                  <span className="font-semibold text-xs text-[#37352f] dark:text-stone-100 flex items-center gap-1.5">
                    <Inbox className="w-3.5 h-3.5 text-blue-600" />
                    Restore All Archived Habits
                  </span>
                  <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 leading-relaxed">
                    Brings all {archivedHabits.length} currently archived habits back onto the active dashboard.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={archivedHabits.length === 0}
                  onClick={handleRestoreAll}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-stone-300 dark:disabled:bg-stone-700 text-white rounded-md font-medium text-xs transition-colors"
                >
                  Restore All ({archivedHabits.length})
                </button>
              </div>

              {/* Reset 3: Reset Workspace to Factory Defaults */}
              <div className="p-3.5 rounded-lg bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-2.5">
                <div className="space-y-0.5">
                  <span className="font-semibold text-xs text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    Reset Entire Workspace to Defaults
                  </span>
                  <p className="text-[11px] text-rose-800/80 dark:text-rose-300/80 leading-relaxed">
                    Completely restores the default habit template, curriculum roadmap, gym schedule, and initial sprints.
                  </p>
                </div>

                {!confirmResetWorkspace ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetWorkspace(true)}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-md font-medium text-xs transition-colors"
                  >
                    Reset Workspace to Factory Template
                  </button>
                ) : (
                  <div className="flex items-center gap-2 p-2 rounded bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800">
                    <span className="text-[11px] font-medium text-rose-900 dark:text-rose-200">
                      Warning: Replaces all customized data. Proceed?
                    </span>
                    <button
                      type="button"
                      onClick={handleExecuteResetWorkspace}
                      className="px-2.5 py-1 bg-rose-700 hover:bg-rose-800 text-white rounded text-[11px] font-bold"
                    >
                      Confirm Full Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetWorkspace(false)}
                      className="px-2 py-1 text-stone-600 dark:text-stone-400 text-[11px]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#ececeb] dark:border-[#2e2e2e] bg-[#fbfbfa] dark:bg-[#252525] flex items-center justify-between text-xs">
          <span className="text-[#37352f]/50 dark:text-stone-400 font-mono text-[11px]">
            {activeHabits.length} active • {archivedHabits.length} archived
          </span>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f] rounded-md font-medium text-xs hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
