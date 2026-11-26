import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, RefreshCw, BrainCircuit, Quote, TrendingUp } from 'lucide-react';
import { Habit } from '../types';

interface AIDailyInsightCardProps {
  habits: Habit[];
  stats: {
    todayCompleted: number;
    todayTotal: number;
    todayRate: number;
    highestStreak: number;
    totalStudyHours: number;
  };
}

interface InsightData {
  analysis: string;
  quote: string;
  principle: string;
  modelUsed?: string;
}

export const AIDailyInsightCard: React.FC<AIDailyInsightCardProps> = ({ habits, stats }) => {
  const [insight, setInsight] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsight = useCallback(async (isManualRefresh = false) => {
    // Check session cache first if not manual refresh
    if (!isManualRefresh) {
      try {
        const cached = sessionStorage.getItem('gemini_daily_insight');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.quote && parsed.analysis) {
            setInsight(parsed);
            return;
          }
        }
      } catch {
        // Continue to fetch if session cache parsing fails
      }
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini/daily-insight', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          habits: habits.map((h) => ({
            id: h.id,
            title: h.title,
            streak: h.streak,
            longestStreak: h.longestStreak,
            targetValue: h.targetValue,
            targetUnit: h.targetUnit,
          })),
          stats,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data: InsightData = await response.json();
      setInsight(data);
      try {
        sessionStorage.setItem('gemini_daily_insight', JSON.stringify(data));
      } catch {
        // Storage failure can be safely ignored
      }
    } catch (err: any) {
      console.warn('AI Daily Insight request falling back to local analysis:', err?.message || err);
      // Resilient fallback with Data Analytics / ML motivation quote
      const fallback: InsightData = {
        analysis: `Your current top streak is ${stats.highestStreak} days with ${stats.todayRate}% daily adherence. Daily gradient steps minimize the long-term loss function of skill acquisition.`,
        quote:
          'In machine learning as in life, consistent daily gradient steps with a small learning rate outperform erratic epoch spikes every single time.',
        principle: 'Stochastic Gradient Descent & Convergence',
      };
      setInsight(fallback);
    } finally {
      setLoading(false);
    }
  }, [habits, stats]);

  useEffect(() => {
    fetchInsight(false);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-white dark:from-blue-950/30 dark:via-indigo-950/20 dark:to-stone-900/40 p-4 sm:p-5 shadow-xs transition-all">
      {/* Background Subtle Tech Motif */}
      <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-blue-400/10 dark:bg-blue-500/10 blur-2xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-blue-200/60 dark:border-blue-900/40">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-blue-600 text-white dark:bg-blue-500 shadow-xs shrink-0">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-900 dark:text-blue-200 tracking-wide uppercase">
                AI Daily Insight
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-medium">
                {insight?.modelUsed ? insight.modelUsed.replace('gemini-', '') : 'Gemini AI'}
              </span>
            </div>
            <p className="text-[11px] text-blue-700/70 dark:text-blue-300/70 truncate">
              Streak Analytics & ML / Data Motivation Engine
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchInsight(true)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-white dark:bg-stone-800 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-stone-700 active:scale-95 transition-all shadow-2xs disabled:opacity-50 cursor-pointer shrink-0"
          title="Regenerate analysis with Gemini"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span className="hidden sm:inline">{loading ? 'Analyzing...' : 'Refresh'}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* ML Streak Analysis */}
        <div className="md:col-span-6 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Streak Convergence & Momentum</span>
          </div>
          {loading && !insight ? (
            <div className="h-10 animate-pulse bg-blue-100/60 dark:bg-blue-900/30 rounded-md" />
          ) : (
            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-sans">
              {insight?.analysis}
            </p>
          )}
        </div>

        {/* Motivation Quote Box */}
        <div className="md:col-span-6 p-3 rounded-lg bg-white/80 dark:bg-stone-900/60 border border-blue-100 dark:border-blue-900/50 shadow-2xs">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
              <Quote className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
              <span>Data & ML Law</span>
            </span>
            {insight?.principle && (
              <span className="text-[10px] font-mono text-stone-500 dark:text-stone-400 truncate max-w-[180px]">
                {insight.principle}
              </span>
            )}
          </div>
          {loading && !insight ? (
            <div className="h-10 animate-pulse bg-indigo-100/50 dark:bg-indigo-950/30 rounded-md" />
          ) : (
            <blockquote className="text-xs font-medium text-stone-900 dark:text-stone-100 italic leading-snug">
              "{insight?.quote}"
            </blockquote>
          )}
        </div>
      </div>
    </div>
  );
};
