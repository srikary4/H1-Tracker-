import React from 'react';
import { ActiveReminderAlert } from '../types';
import { Bell, Check, Clock, X, ArrowRight, Sparkles } from 'lucide-react';

interface ReminderToastProps {
  alert: ActiveReminderAlert;
  onDismiss: (id: string) => void;
  onSnooze: (alert: ActiveReminderAlert, minutes: number) => void;
  onQuickLog: (alert: ActiveReminderAlert) => void;
  onNavigateToView: (view: 'gym' | 'table') => void;
}

export const ReminderToast: React.FC<ReminderToastProps> = ({
  alert,
  onDismiss,
  onSnooze,
  onQuickLog,
  onNavigateToView,
}) => {
  const isGym = alert.habitType === 'gym';
  const isReading = alert.habitType === 'reading';

  return (
    <div
      id={`toast-reminder-${alert.id}`}
      className="fixed top-5 right-5 z-50 max-w-md w-full sm:w-[420px] bg-white dark:bg-[#1f1f1f] border-2 border-blue-500/30 dark:border-blue-500/40 rounded-xl shadow-2xl p-4 select-none animate-in slide-in-from-top-4 duration-300 backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-xl shrink-0 shadow-2xs">
          {alert.icon || (isGym ? '🏋️' : isReading ? '📖' : '🔔')}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider font-mono text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/80 px-2 py-0.5 rounded-full">
              <Bell className="w-2.5 h-2.5" />
              Scheduled Reminder
            </span>
            <span className="text-[11px] text-[#37352f]/40 dark:text-stone-500 font-mono">
              Just now
            </span>
          </div>

          <h4 className="text-sm font-bold text-[#37352f] dark:text-stone-100 leading-tight">
            {alert.habitTitle}
          </h4>

          <p className="text-xs text-[#37352f]/70 dark:text-stone-300 mt-1 leading-relaxed">
            {alert.message}
          </p>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-2 border-t border-[#ececeb] dark:border-stone-800">
            <button
              id="btn-toast-quick-log"
              onClick={() => onQuickLog(alert)}
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-semibold shadow-xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark Done Today</span>
            </button>

            {isGym && (
              <button
                id="btn-toast-open-gym"
                onClick={() => {
                  onNavigateToView('gym');
                  onDismiss(alert.id);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/60 dark:hover:bg-orange-900/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 rounded-md text-xs font-medium transition-colors"
              >
                <span>View PPL Split</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}

            <button
              id="btn-toast-snooze"
              onClick={() => onSnooze(alert, 10)}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#37352f]/70 dark:text-stone-400 hover:bg-[#efefed] dark:hover:bg-stone-800 rounded-md transition-colors"
            >
              <Clock className="w-3 h-3" />
              <span>Snooze 10m</span>
            </button>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={() => onDismiss(alert.id)}
          className="text-[#37352f]/40 hover:text-[#37352f] dark:text-stone-400 dark:hover:text-stone-200 p-1 rounded-md transition-colors"
          title="Dismiss alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
