import React from 'react';
import { 
  CheckSquare, 
  BookOpen, 
  Target, 
  BarChart3, 
  Timer, 
  Plus, 
  Layers, 
  ChevronLeft, 
  ChevronRight,
  Sun,
  Moon,
  Sparkles,
  Flame,
  Download,
  Upload,
  RotateCcw,
  Dumbbell,
  Bell,
  GraduationCap,
  Settings,
  Sliders
} from 'lucide-react';
import { ViewMode, WorkspaceSettings } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenAddModal: () => void;
  onOpenTimerModal: () => void;
  onOpenReminderModal?: () => void;
  onOpenSettings?: () => void;
  onExport: () => void;
  onImport: () => void;
  onReset: () => void;
  settings: WorkspaceSettings;
  onUpdateSettings: (settings: Partial<WorkspaceSettings>) => void;
  stats: {
    todayCompleted: number;
    todayTotal: number;
    todayRate: number;
    highestStreak: number;
    totalStudyHours: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  onOpenAddModal,
  onOpenTimerModal,
  onOpenReminderModal,
  onOpenSettings,
  onExport,
  onImport,
  onReset,
  settings,
  onUpdateSettings,
  stats
}) => {
  const views: { id: ViewMode; label: string; icon: React.ElementType }[] = [
    { id: 'table', label: 'Habits Database', icon: CheckSquare },
    { id: 'console', label: "Today's Dials (Console)", icon: Sliders },
    { id: 'study-ppl', label: 'Study PPL Split', icon: GraduationCap },
    { id: 'gym', label: 'Gym Timetable (7-Day)', icon: Dumbbell },
    { id: 'matrix', label: '30-Day Matrix', icon: Layers },
    { id: 'calendar', label: 'Monthly Calendar', icon: BookOpen },
    { id: 'analytics', label: 'Analytics & Heatmap', icon: BarChart3 },
    { id: 'sprint', label: 'Monthly Goals', icon: Target },
  ];

  if (collapsed) {
    return (
      <aside 
        id="notion-sidebar-collapsed"
        className="w-14 shrink-0 bg-[#f7f7f5] dark:bg-[#1f1f1f] border-r border-[#ececeb] dark:border-[#2e2e2e] flex flex-col items-center py-3 select-none transition-all duration-200"
      >
        <button
          id="btn-sidebar-expand"
          onClick={onToggleCollapse}
          className="p-2 text-[#37352f]/60 hover:text-[#37352f] dark:text-stone-400 dark:hover:text-stone-100 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded-md mb-4"
          title="Expand sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex flex-col gap-1.5 w-full items-center px-1.5">
          {views.map((v) => {
            const Icon = v.icon;
            const active = currentView === v.id;
            return (
              <button
                key={v.id}
                id={`btn-sidebar-icon-${v.id}`}
                onClick={() => onSelectView(v.id)}
                className={`p-2.5 rounded-md transition-colors ${
                  active 
                    ? 'bg-[#efefed] dark:bg-stone-800 text-[#37352f] dark:text-stone-100 font-semibold' 
                    : 'text-[#37352f]/60 dark:text-stone-400 hover:bg-[#efefed] dark:hover:bg-stone-800'
                }`}
                title={v.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        <div className="mt-auto flex flex-col gap-2 items-center">
          {onOpenReminderModal && (
            <button
              id="btn-reminders-mini"
              onClick={onOpenReminderModal}
              className="p-2.5 text-blue-600 dark:text-blue-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded-md"
              title="Daily Reminders"
            >
              <Bell className="w-4 h-4" />
            </button>
          )}
          <button
            id="btn-focus-timer-mini"
            onClick={onOpenTimerModal}
            className="p-2.5 text-amber-600 dark:text-amber-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded-md"
            title="Focus Timer"
          >
            <Timer className="w-4 h-4" />
          </button>
          <button
            id="btn-theme-toggle-mini"
            onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            className="p-2 text-[#37352f]/60 dark:text-stone-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded-md"
            title="Toggle theme"
          >
            {settings.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside 
      id="notion-sidebar-expanded"
      className="w-[240px] shrink-0 bg-[#f7f7f5] dark:bg-[#1f1f1f] border-r border-[#ececeb] dark:border-[#2e2e2e] flex flex-col h-full select-none text-sm text-[#37352f] dark:text-stone-300 font-sans transition-all duration-200"
    >
      {/* Workspace Header */}
      <div className="p-4 flex items-center justify-between hover:bg-[#efefed] dark:hover:bg-stone-800/60 cursor-pointer border-b border-[#ececeb] dark:border-[#2e2e2e]">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-6 h-6 bg-[#37352f] dark:bg-stone-200 rounded flex items-center justify-center text-white dark:text-[#37352f] text-[10px] font-bold shrink-0">
            ML
          </div>
          <div className="truncate">
            <span className="font-medium text-sm text-[#37352f] dark:text-stone-100 truncate block">
              {settings.workspaceTitle || 'Habit OS / Analytics'}
            </span>
          </div>
        </div>
        <button
          id="btn-sidebar-collapse"
          onClick={onToggleCollapse}
          className="p-1 text-[#37352f]/40 hover:text-[#37352f] dark:text-stone-400 dark:hover:text-stone-200 rounded transition-colors"
          title="Collapse sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Daily Progress Target Pill */}
      <div className="mx-3 my-2.5 p-3 rounded-lg bg-white dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-[#37352f]/80 dark:text-stone-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Today's Target
          </span>
          <span className="font-bold text-[#37352f] dark:text-stone-100">
            {stats.todayCompleted}/{stats.todayTotal} ({stats.todayRate}%)
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#efefed] dark:bg-stone-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${stats.todayRate}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-[#37352f]/60 dark:text-stone-400 mt-2">
          <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400 font-medium">
            <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
            Streak: {stats.highestStreak}d
          </span>
          <span>{stats.totalStudyHours}h logged</span>
        </div>
      </div>

      {/* Main Views Navigation */}
      <nav className="flex-1 py-1 px-2 space-y-0.5 text-sm text-[#37352f]/70 dark:text-stone-300 overflow-y-auto">
        <div className="px-2 py-1.5 text-[11px] font-bold text-[#37352f]/40 dark:text-stone-500 uppercase tracking-wider">
          Workspace
        </div>
        {views.map((v) => {
          const Icon = v.icon;
          const active = currentView === v.id;
          return (
            <div
              key={v.id}
              id={`nav-view-${v.id}`}
              onClick={() => onSelectView(v.id)}
              className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                active
                  ? 'bg-[#efefed] dark:bg-stone-800 text-[#37352f] dark:text-stone-100 font-medium'
                  : 'hover:bg-[#efefed] dark:hover:bg-stone-800 text-[#37352f]/80 dark:text-stone-300'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#37352f] dark:text-stone-100' : 'text-[#37352f]/60 dark:text-stone-400'}`} />
              <span className="truncate">{v.label}</span>
            </div>
          );
        })}

        {/* Quick Action Buttons */}
        <div className="pt-3 space-y-1.5 border-t border-[#ececeb] dark:border-[#2e2e2e] mt-3">
          <button
            id="btn-add-habit-sidebar"
            onClick={onOpenAddModal}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f] font-medium text-xs rounded-md shadow-2xs hover:opacity-90 transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Habit</span>
          </button>

          <button
            id="btn-open-pomodoro"
            onClick={onOpenTimerModal}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f] dark:text-stone-200 text-xs rounded-md hover:bg-[#efefed] dark:hover:bg-stone-800 transition-colors"
          >
            <Timer className="w-3.5 h-3.5 text-orange-600" />
            <span>Focus Pomodoro</span>
          </button>

          {onOpenReminderModal && (
            <button
              id="btn-sidebar-reminders"
              onClick={onOpenReminderModal}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f] dark:text-stone-200 text-xs rounded-md hover:bg-[#efefed] dark:hover:bg-stone-800 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Daily Reminders</span>
            </button>
          )}

          {onOpenSettings && (
            <button
              id="btn-sidebar-settings"
              onClick={onOpenSettings}
              className="w-full flex items-center justify-between px-3 py-1.5 bg-white dark:bg-[#252525] border border-[#ececeb] dark:border-[#2e2e2e] text-[#37352f] dark:text-stone-200 text-xs rounded-md hover:bg-[#efefed] dark:hover:bg-stone-800 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5 text-stone-600 dark:text-stone-400" />
                <span>Workspace Settings</span>
              </div>
              {settings.autoArchiveInactiveHabits && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Auto-archive active" />
              )}
            </button>
          )}
        </div>
      </nav>

      {/* Footer Settings & Theme Toggle */}
      <div className="p-3 border-t border-[#ececeb] dark:border-[#2e2e2e] text-xs text-[#37352f]/60 dark:text-stone-400">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {onOpenSettings && (
              <button
                id="btn-footer-settings"
                onClick={onOpenSettings}
                className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded hover:text-blue-600 dark:hover:text-blue-400"
                title="Workspace Settings & Auto-Archive"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              id="btn-export-json"
              onClick={onExport}
              className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded hover:text-[#37352f] dark:hover:text-stone-200"
              title="Export workspace backup (JSON)"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-import-json"
              onClick={onImport}
              className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded hover:text-[#37352f] dark:hover:text-stone-200"
              title="Import workspace backup"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-reset-template"
              onClick={onReset}
              className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded hover:text-rose-600"
              title="Reset to default template"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            id="btn-theme-toggle"
            onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            className="p-1 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded hover:text-[#37352f] dark:hover:text-stone-200 flex items-center gap-1"
            title="Toggle Dark / Light Mode"
          >
            {settings.darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[10px]">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#37352f]" />
                <span className="text-[10px]">Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
