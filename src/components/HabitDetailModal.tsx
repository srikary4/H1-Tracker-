import React, { useState } from 'react';
import { Habit, Priority, HabitHistoryRecord } from '../types';
import { 
  X, 
  Flame, 
  Sparkles, 
  FileCode, 
  BookOpen, 
  ExternalLink, 
  Plus, 
  Check, 
  Copy, 
  Calendar, 
  Clock, 
  Tag, 
  Trash2,
  Edit3,
  StickyNote,
  Archive,
  RotateCcw
} from 'lucide-react';
import { getPriorityColorClasses } from '../utils/formulas';
import { getTodayISO } from '../utils/dates';
import { DailyTargetProgressBar } from './DailyTargetProgressBar';

interface HabitDetailModalProps {
  habit: Habit | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateHabit: (updated: Habit) => void;
}

export const HabitDetailModal: React.FC<HabitDetailModalProps> = ({
  habit,
  isOpen,
  onClose,
  onUpdateHabit,
}) => {
  if (!isOpen || !habit) return null;

  const todayStr = getTodayISO();
  const [title, setTitle] = useState(habit.title);
  const [description, setDescription] = useState(habit.description);
  const [notesMarkdown, setNotesMarkdown] = useState(habit.notesMarkdown || '');
  const [todayNote, setTodayNote] = useState(habit.history[todayStr]?.notes || '');
  const [codeLanguage, setCodeLanguage] = useState<'python' | 'sql' | 'bash' | 'markdown'>(
    habit.codeSnippet?.language || 'python'
  );
  const [codeContent, setCodeContent] = useState(habit.codeSnippet?.code || '');
  const [newTag, setNewTag] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // New resource inputs
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [resourceType, setResourceType] = useState<'Paper' | 'Course' | 'Dataset' | 'Doc' | 'Repo' | 'Book'>('Paper');

  const priorityStyle = getPriorityColorClasses(habit.priority);

  const handleSave = () => {
    const updatedHistory = { ...habit.history };
    if (todayNote.trim()) {
      updatedHistory[todayStr] = {
        ...(updatedHistory[todayStr] || { completed: false }),
        notes: todayNote.trim()
      };
    } else if (updatedHistory[todayStr]) {
      const { notes: _, ...rest } = updatedHistory[todayStr];
      updatedHistory[todayStr] = rest;
    }

    onUpdateHabit({
      ...habit,
      title: title.trim() || habit.title,
      description: description.trim(),
      notesMarkdown,
      history: updatedHistory,
      codeSnippet: codeContent.trim() ? { language: codeLanguage, code: codeContent } : undefined,
    });
  };

  const handleAddTag = () => {
    if (newTag.trim() && !habit.tags.includes(newTag.trim())) {
      const updatedTags = [...habit.tags, newTag.trim()];
      onUpdateHabit({ ...habit, tags: updatedTags });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = habit.tags.filter((t) => t !== tagToRemove);
    onUpdateHabit({ ...habit, tags: updatedTags });
  };

  const handleAddResource = () => {
    if (!resourceTitle.trim()) return;
    const newRes = {
      id: `r-${Date.now()}`,
      title: resourceTitle.trim(),
      url: resourceUrl.trim() || undefined,
      type: resourceType
    };
    const updatedResources = [...(habit.resources || []), newRes];
    onUpdateHabit({ ...habit, resources: updatedResources });
    setResourceTitle('');
    setResourceUrl('');
  };

  const handleRemoveResource = (resId: string) => {
    const updated = (habit.resources || []).filter((r) => r.id !== resId);
    onUpdateHabit({ ...habit, resources: updated });
  };

  const handleCopyCode = () => {
    if (codeContent) {
      navigator.clipboard.writeText(codeContent);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const totalCompletions = Object.keys(habit.history || {}).filter((k) => Boolean(habit.history[k]?.completed)).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/40 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-[#1f1f1f] border border-[#ececeb] dark:border-stone-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Cover Header Banner */}
        <div className="h-24 bg-[#f7f7f5] dark:bg-[#141414] border-b border-[#ececeb] dark:border-stone-800 relative p-3 flex items-start justify-end">
          <button
            onClick={() => {
              handleSave();
              onClose();
            }}
            className="p-1 text-[#37352f]/60 hover:text-[#37352f] hover:bg-[#ececeb] rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Page Content */}
        <div className="px-6 pb-6 pt-0 flex-1">
          {/* Floating Icon */}
          <div className="-mt-8 mb-3 flex items-center justify-between">
            <div className="w-14 h-14 rounded-lg bg-white dark:bg-[#202020] border border-[#ececeb] dark:border-[#2e2e2e] shadow-xs flex items-center justify-center text-3xl">
              {habit.icon}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const newArchived = !habit.archived;
                  onUpdateHabit({ ...habit, archived: newArchived });
                }}
                className={`text-xs px-2.5 py-1 rounded font-medium border flex items-center gap-1 transition-colors ${
                  habit.archived
                    ? 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                    : 'bg-[#f7f7f5] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-300 border-[#ececeb] dark:border-stone-700 hover:bg-[#efefed]'
                }`}
                title={habit.archived ? 'Restore to active dashboard' : 'Archive habit to clean dashboard'}
              >
                <Archive className="w-3 h-3" />
                <span>{habit.archived ? 'Archived (Restore)' : 'Archive'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Reset streaks and completion logs for "${habit.title}" back to 0?`)) {
                    onUpdateHabit({ ...habit, streak: 0, longestStreak: 0, history: {} });
                  }
                }}
                className="text-xs px-2 py-1 rounded font-medium border border-[#ececeb] dark:border-stone-700 bg-[#f7f7f5] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-300 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-1 transition-colors"
                title="Reset streak to 0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Streak</span>
              </button>

              <span className={`text-xs px-2 py-0.5 rounded font-medium border ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}>
                {habit.priority} Priority
              </span>
            </div>
          </div>

          {/* Editable Title */}
          <div className="space-y-1 mb-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              placeholder="Habit Name"
              className="text-xl sm:text-2xl font-bold text-[#37352f] dark:text-stone-100 bg-transparent border-b border-transparent hover:border-[#ececeb] dark:hover:border-stone-700 focus:border-blue-500 outline-hidden w-full py-0.5"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleSave}
              placeholder="Add description or focus intent..."
              className="text-xs text-[#37352f]/60 dark:text-stone-400 bg-transparent outline-hidden w-full"
            />
          </div>

          {/* Notion Database Properties Grid */}
          <div className="bg-[#f7f7f5] dark:bg-[#252525] p-3 rounded-lg border border-[#ececeb] dark:border-stone-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-6">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#37352f]/50 dark:text-stone-400 block mb-0.5">
                Daily Target & Today
              </span>
              <DailyTargetProgressBar
                habit={habit}
                dateStr={todayStr}
                onUpdateValue={(hId, dStr, val) => {
                  const currentRec = habit.history[dStr];
                  const isDone = val >= habit.targetValue && habit.targetValue > 0;
                  const updatedHabit = {
                    ...habit,
                    history: {
                      ...habit.history,
                      [dStr]: {
                        ...currentRec,
                        value: val,
                        completed: isDone,
                        timestamp: Date.now(),
                      }
                    }
                  };
                  onUpdateHabit(updatedHabit);
                }}
              />
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-[#37352f]/50 dark:text-stone-400 block mb-0.5">
                Frequency
              </span>
              <span className="font-semibold text-[#37352f] dark:text-stone-200">
                {habit.frequency}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-[#37352f]/50 dark:text-stone-400 block mb-0.5">
                Current Streak
              </span>
              <span className="font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-1 font-mono">
                <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                {habit.streak} Days
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-[#37352f]/50 dark:text-stone-400 block mb-0.5">
                Total Check-ins
              </span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 font-mono">
                {totalCompletions} Days
              </span>
            </div>
          </div>

          {/* Today's Quick Progress Note */}
          <div className="mb-6 p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Today's Quick Progress Note ({todayStr})
              </span>
              <span className="text-[10px] text-amber-700/70 dark:text-amber-300/70 font-mono">
                Shows preview icon in Table View
              </span>
            </div>
            <input
              type="text"
              value={todayNote}
              onChange={(e) => setTodayNote(e.target.value)}
              onBlur={handleSave}
              placeholder="e.g. Completed 2 LeetCode Mediums or 45 mins outdoor walk..."
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/80 rounded outline-hidden text-[#37352f] dark:text-stone-200 placeholder-amber-700/40 dark:placeholder-amber-300/40"
            />
          </div>

          {/* Tags Section */}
          <div className="mb-6">
            <span className="text-xs font-semibold text-[#37352f] dark:text-stone-300 flex items-center gap-1.5 mb-2">
              <Tag className="w-3.5 h-3.5 text-[#37352f]/40" />
              Categorical Tags
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {habit.tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 bg-[#f7f7f5] dark:bg-stone-800 text-[#37352f] dark:text-stone-300 rounded font-mono border border-[#ececeb] dark:border-stone-700"
                >
                  #{t}
                  <button
                    onClick={() => handleRemoveTag(t)}
                    className="text-[#37352f]/40 hover:text-rose-600 ml-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}

              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="+ add tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  className="px-2 py-0.5 text-xs bg-transparent border border-dashed border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-300 outline-hidden w-20"
                />
              </div>
            </div>
          </div>

          {/* Code Snippet & Formulas Block (PyTorch / SQL / Python) */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#37352f] dark:text-stone-300 flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-blue-600" />
                Code Template & Architecture Snippet
              </span>

              <div className="flex items-center gap-2">
                <select
                  value={codeLanguage}
                  onChange={(e) => setCodeLanguage(e.target.value as any)}
                  className="px-2 py-0.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-300"
                >
                  <option value="python">Python / PyTorch</option>
                  <option value="sql">SQL / DuckDB</option>
                  <option value="bash">Bash / Docker</option>
                  <option value="markdown">Markdown</option>
                </select>

                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2 py-0.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 hover:bg-[#efefed] dark:hover:bg-stone-700 text-[#37352f] dark:text-stone-300 rounded border border-[#ececeb] dark:border-stone-700"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <textarea
              rows={6}
              value={codeContent}
              onChange={(e) => setCodeContent(e.target.value)}
              onBlur={handleSave}
              placeholder="Paste PyTorch training block, SQL query, or pipeline commands here..."
              className="w-full p-3 font-mono text-xs bg-[#191919] text-stone-100 rounded-lg border border-stone-800 outline-hidden leading-relaxed"
            />
          </div>

          {/* Markdown Notes & Takeaways */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#37352f] dark:text-stone-300 flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                Study Notes & Deconstruction Summary
              </span>
            </div>

            <textarea
              rows={5}
              value={notesMarkdown}
              onChange={(e) => setNotesMarkdown(e.target.value)}
              onBlur={handleSave}
              placeholder="Type your study notes, mathematical equations, paper findings, or interview checklist..."
              className="w-full p-3 text-xs bg-[#f7f7f5] dark:bg-stone-900 border border-[#ececeb] dark:border-stone-800 rounded-lg outline-hidden text-[#37352f] dark:text-stone-200 font-mono leading-relaxed"
            />
          </div>

          {/* Learning Resources & Paper References */}
          <div className="mb-6">
            <span className="text-xs font-semibold text-[#37352f] dark:text-stone-300 flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              Curated Papers & Reference Bookmarks
            </span>

            {/* List */}
            <div className="space-y-1.5 mb-3">
              {(habit.resources || []).map((res) => (
                <div
                  key={res.id}
                  className="p-2 bg-[#f7f7f5] dark:bg-stone-900/60 rounded border border-[#ececeb] dark:border-stone-800 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[10px] px-1.5 py-0.2 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded font-mono">
                      {res.type}
                    </span>
                    <span className="font-medium text-[#37352f] dark:text-stone-200 truncate">
                      {res.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {res.url && (
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 text-[11px]"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <button
                      onClick={() => handleRemoveResource(res.id)}
                      className="text-[#37352f]/40 hover:text-rose-600 p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Resource Input */}
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value as any)}
                className="w-full sm:w-28 px-2 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-200"
              >
                <option value="Paper">Paper</option>
                <option value="Course">Course</option>
                <option value="Dataset">Dataset</option>
                <option value="Doc">Documentation</option>
                <option value="Repo">Repo</option>
                <option value="Book">Book</option>
              </select>

              <input
                type="text"
                placeholder="Resource title (e.g. Attention Is All You Need)"
                value={resourceTitle}
                onChange={(e) => setResourceTitle(e.target.value)}
                className="w-full sm:flex-1 px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-200 outline-hidden"
              />

              <input
                type="text"
                placeholder="https://..."
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                className="w-full sm:w-44 px-3 py-1.5 text-xs bg-[#f7f7f5] dark:bg-stone-800 border border-[#ececeb] dark:border-stone-700 rounded text-[#37352f] dark:text-stone-200 outline-hidden"
              />

              <button
                onClick={handleAddResource}
                className="w-full sm:w-auto px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 shrink-0"
              >
                + Add Link
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#f7f7f5] dark:bg-[#191919] border-t border-[#ececeb] dark:border-stone-800 flex items-center justify-between text-xs">
          <span className="text-[#37352f]/60 font-mono text-[11px]">
            Created {habit.createdAt}
          </span>
          <button
            onClick={() => {
              handleSave();
              onClose();
            }}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
          >
            Save & Done
          </button>
        </div>
      </div>
    </div>
  );
};
