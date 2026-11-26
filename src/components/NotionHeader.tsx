import React, { useState, useRef, useEffect } from 'react';
import { 
  Image as ImageIcon, 
  Smile, 
  Search, 
  Table as TableIcon, 
  Grid3X3, 
  Calendar as CalendarIcon, 
  BarChart2, 
  Target, 
  Plus, 
  Sparkles,
  Check,
  X,
  Dumbbell,
  Bell,
  GraduationCap,
  Sliders
} from 'lucide-react';
import { NotionCoverStyle, ViewMode, WorkspaceSettings } from '../types';

interface NotionHeaderProps {
  settings: WorkspaceSettings;
  onUpdateSettings: (settings: Partial<WorkspaceSettings>) => void;
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddModal: () => void;
  onOpenReminderModal?: () => void;
  activeReminderCount?: number;
}

const COVER_GRADIENTS: Record<NotionCoverStyle, { name: string; class: string }> = {
  'gradient-neural': {
    name: 'Deep Neural Purple',
    class: 'bg-linear-to-r from-indigo-900 via-purple-900 to-slate-950'
  },
  'gradient-matrix': {
    name: 'Matrix Data Stream',
    class: 'bg-linear-to-r from-emerald-950 via-teal-900 to-stone-900'
  },
  'gradient-analytics': {
    name: 'Analytics Cobalt',
    class: 'bg-linear-to-r from-blue-900 via-indigo-950 to-slate-900'
  },
  'gradient-deepspace': {
    name: 'Obsidian Minimal',
    class: 'bg-linear-to-r from-stone-900 via-neutral-900 to-black'
  },
  'gradient-minimal': {
    name: 'Crisp Slate Warmth',
    class: 'bg-linear-to-r from-amber-900/40 via-purple-900/30 to-blue-900/40 bg-stone-800'
  },
  'custom': {
    name: 'Custom',
    class: 'bg-linear-to-r from-purple-800 to-blue-700'
  }
};

const ICONS = ['📚', '🏋️', '⚡', '🎯', '🧠', '🏃', '💧', '🥗', '🧘', '🔥', '📈', '✨'];

export const NotionHeader: React.FC<NotionHeaderProps> = ({
  settings,
  onUpdateSettings,
  currentView,
  onSelectView,
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  onOpenReminderModal,
  activeReminderCount,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(settings.workspaceTitle);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitleInput(settings.workspaceTitle);
  }, [settings.workspaceTitle]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isEditingTitle]);

  const handleSaveTitle = () => {
    if (titleInput.trim()) {
      onUpdateSettings({ workspaceTitle: titleInput.trim() });
    }
    setIsEditingTitle(false);
  };

  const tabs: { id: ViewMode; label: string; icon: React.ElementType }[] = [
    { id: 'table', label: 'Database Table', icon: TableIcon },
    { id: 'console', label: "Today's Dials", icon: Sliders },
    { id: 'study-ppl', label: 'Study PPL Split', icon: GraduationCap },
    { id: 'gym', label: 'Gym Timetable', icon: Dumbbell },
    { id: 'matrix', label: '30-Day Grid', icon: Grid3X3 },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'analytics', label: 'Analytics & Heatmap', icon: BarChart2 },
    { id: 'sprint', label: 'Monthly Goals', icon: Target },
  ];

  const currentCover = COVER_GRADIENTS[settings.coverStyle] || COVER_GRADIENTS['gradient-neural'];

  return (
    <header className="relative w-full border-b border-[#e9e8e4] dark:border-[#2f3438] bg-white dark:bg-[#191919] select-none">
      {/* Cover Banner */}
      <div 
        id="notion-cover-banner"
        className={`w-full h-36 sm:h-44 ${currentCover.class} relative group transition-all duration-300 overflow-hidden flex items-end justify-end p-3`}
      >
        {/* Subtle decorative grid/code lines */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {/* Banner Controls Button */}
        <div className="relative z-10 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            id="btn-change-cover"
            onClick={() => setShowCoverPicker(!showCoverPicker)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-black/60 hover:bg-black/80 text-white rounded-md backdrop-blur-xs transition-colors shadow-xs"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Change Cover</span>
          </button>
        </div>

        {/* Cover Style Picker Dropdown */}
        {showCoverPicker && (
          <div className="absolute right-4 top-12 z-30 p-3 bg-white dark:bg-[#202020] border border-stone-200 dark:border-[#2f3438] rounded-xl shadow-xl w-64 text-xs">
            <div className="flex items-center justify-between font-semibold text-stone-800 dark:text-stone-200 mb-2">
              <span>Choose Banner Theme</span>
              <button onClick={() => setShowCoverPicker(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-1.5">
              {(Object.keys(COVER_GRADIENTS) as NotionCoverStyle[]).map((key) => {
                const item = COVER_GRADIENTS[key];
                return (
                  <button
                    key={key}
                    onClick={() => {
                      onUpdateSettings({ coverStyle: key });
                      setShowCoverPicker(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-1.5 rounded-lg border text-left transition-all ${
                      settings.coverStyle === key
                        ? 'border-purple-500 ring-1 ring-purple-500 font-medium text-purple-950 dark:text-purple-200'
                        : 'border-transparent hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-md ${item.class} shrink-0`} />
                    <span className="truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Header Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative">
        {/* Page Icon floating over banner */}
        <div className="relative -mt-10 sm:-mt-12 mb-3 flex items-center justify-between">
          <div className="relative group inline-block">
            <button
              id="btn-icon-picker"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white dark:bg-[#202020] border-2 border-white dark:border-[#191919] shadow-md flex items-center justify-center text-3xl sm:text-4xl hover:scale-105 transition-transform"
              title="Click to change icon"
            >
              {settings.pageIcon}
            </button>

            {/* Icon Picker Popover */}
            {showIconPicker && (
              <div className="absolute left-0 top-22 z-30 p-2.5 bg-white dark:bg-[#202020] border border-stone-200 dark:border-[#2f3438] rounded-xl shadow-xl w-56 grid grid-cols-4 gap-2">
                {ICONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      onUpdateSettings({ pageIcon: emoji });
                      setShowIconPicker(false);
                    }}
                    className="p-2 text-2xl hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors flex items-center justify-center"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {onOpenReminderModal && (
              <button
                id="btn-header-reminders"
                onClick={onOpenReminderModal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#202020] border border-[#ececeb] dark:border-[#2f3438] text-[#37352f] dark:text-stone-200 rounded-lg text-xs font-medium hover:bg-[#efefed] dark:hover:bg-stone-800 transition-colors shadow-2xs"
                title="Configure Daily Reading & Gym Reminders"
              >
                <Bell className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Reminders</span>
                {Boolean(activeReminderCount && activeReminderCount > 0) && (
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                )}
              </button>
            )}

            <button
              id="btn-header-add-habit"
              onClick={onOpenAddModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#37352f] dark:bg-stone-100 text-white dark:text-[#37352f] rounded-lg text-xs font-medium hover:opacity-90 transition-opacity shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Habit</span>
            </button>
          </div>
        </div>

        {/* Page Title & Breadcrumbs */}
        <div className="mb-4">
          <div className="text-[11px] text-[#37352f]/50 dark:text-stone-400 flex items-center gap-1.5 mb-1 font-sans">
            <span>Habit Tracker</span>
            <span>/</span>
            <span className="text-[#37352f] dark:text-stone-200 font-medium">Study & Code Optimization</span>
          </div>

          {isEditingTitle ? (
            <div className="flex items-center gap-2">
              <input
                ref={titleInputRef}
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveTitle();
                  if (e.key === 'Escape') setIsEditingTitle(false);
                }}
                className="text-2xl sm:text-3xl font-bold text-[#37352f] dark:text-stone-100 bg-transparent border-b-2 border-blue-600 outline-hidden py-0.5 w-full font-sans tracking-tight"
              />
              <button
                onClick={handleSaveTitle}
                className="p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 rounded"
              >
                <Check className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <h1 
              id="workspace-main-title"
              onClick={() => setIsEditingTitle(true)}
              className="text-2xl sm:text-3xl font-bold text-[#37352f] dark:text-stone-100 tracking-tight cursor-text hover:bg-[#efefed] dark:hover:bg-stone-800/40 rounded px-1 -ml-1 transition-colors inline-block font-sans"
              title="Click to edit title"
            >
              {settings.workspaceTitle}
            </h1>
          )}

          <p className="text-xs text-[#37352f]/70 dark:text-stone-400 mt-1 max-w-3xl leading-relaxed">
            Deliberate daily habit tracking system for reading, gym workouts, and personal mastery. Track consistency, daily targets, and streaks with database views and progress formulas.
          </p>
        </div>

        {/* View Switcher Tabs & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 pb-2.5 border-t border-[#ececeb] dark:border-[#2e2e2e]">
          {/* Scrollable View Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentView === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-view-${tab.id}`}
                  onClick={() => onSelectView(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#efefed] dark:bg-stone-800 text-[#37352f] dark:text-stone-100 font-medium'
                      : 'text-[#37352f]/60 dark:text-stone-400 hover:bg-[#efefed]/60 dark:hover:bg-stone-800/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#37352f] dark:text-stone-100' : 'text-[#37352f]/50 dark:text-stone-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#37352f]/40 dark:text-stone-400" />
              <input
                id="search-habits-input"
                type="text"
                placeholder="Search habits, tags, routines..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-8 pr-3 py-1 text-xs bg-[#f7f7f5] dark:bg-stone-900 border border-[#ececeb] dark:border-stone-800 rounded text-[#37352f] dark:text-stone-200 placeholder-[#37352f]/40 dark:placeholder-stone-500 outline-hidden focus:border-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#37352f]/40 hover:text-[#37352f]"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
