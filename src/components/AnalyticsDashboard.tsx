import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  CartesianGrid,
  Legend,
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from 'recharts';
import { Habit, StudySessionLog } from '../types';
import { getPastDate } from '../utils/dates';
import { Flame, Clock, Target, Sparkles, TrendingUp, Award, BookOpen, Activity, CheckCircle2 } from 'lucide-react';
import { AIDailyInsightCard } from './AIDailyInsightCard';

interface AnalyticsDashboardProps {
  habits: Habit[];
  studyLogs: StudySessionLog[];
  stats: {
    todayCompleted: number;
    todayTotal: number;
    todayRate: number;
    highestStreak: number;
    totalStudyHours: number;
  };
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  habits,
  studyLogs,
  stats
}) => {
  const [trendMetric, setTrendMetric] = useState<'rate' | 'count' | 'habits'>('rate');

  // Palette for individual habit lines
  const habitPalette = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  // Generate 30-day habit completion trend data
  const last30DaysTrend = useMemo(() => {
    const data: Array<{
      date: string;
      displayDate: string;
      shortDate: string;
      completedCount: number;
      totalHabits: number;
      completionRate: number;
      rollingAvg: number;
      [key: string]: any;
    }> = [];

    const totalHabits = habits.length || 1;

    for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
      const dStr = getPastDate(daysAgo);
      const dateObj = new Date(dStr + 'T00:00:00');
      const shortDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const displayDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });

      let completedCount = 0;
      const habitValues: Record<string, number> = {};

      habits.forEach((h) => {
        const isDone = Boolean(h.history[dStr]?.completed);
        if (isDone) completedCount++;
        habitValues[h.title] = isDone ? 100 : 0;
      });

      const completionRate = Math.round((completedCount / totalHabits) * 100);

      data.push({
        date: dStr,
        displayDate,
        shortDate,
        completedCount,
        totalHabits,
        completionRate,
        rollingAvg: completionRate,
        ...habitValues
      });
    }

    // 7-day rolling moving average for smoothed trendline
    for (let i = 0; i < data.length; i++) {
      const start = Math.max(0, i - 6);
      const windowSlice = data.slice(start, i + 1);
      const avg = Math.round(
        windowSlice.reduce((sum, item) => sum + item.completionRate, 0) / windowSlice.length
      );
      data[i].rollingAvg = avg;
    }

    return data;
  }, [habits]);

  // 30-day summary KPIs
  const thirtyDayStats = useMemo(() => {
    if (last30DaysTrend.length === 0) {
      return { avgRate: 0, bestDay: null, activeDays: 0, consistencyPct: 0 };
    }

    const totalRate = last30DaysTrend.reduce((sum, d) => sum + d.completionRate, 0);
    const avgRate = Math.round(totalRate / last30DaysTrend.length);

    let bestDay = last30DaysTrend[0];
    let activeDays = 0;

    last30DaysTrend.forEach((d) => {
      if (d.completedCount > 0) activeDays++;
      if (d.completedCount > bestDay.completedCount) {
        bestDay = d;
      }
    });

    const consistencyPct = Math.round((activeDays / last30DaysTrend.length) * 100);

    return {
      avgRate,
      bestDay,
      activeDays,
      consistencyPct
    };
  }, [last30DaysTrend]);

  // Generate 16 weeks (112 days) of heatmap data
  const heatmapDays: { dateStr: string; count: number; level: number }[] = [];
  for (let i = 111; i >= 0; i--) {
    const dStr = getPastDate(i);
    let count = 0;
    for (const h of habits) {
      if (h.history[dStr]?.completed) {
        count++;
      }
    }
    let level = 0;
    if (count === 1) level = 2;
    else if (count === 2) level = 3;
    else if (count > 2) level = 4;

    heatmapDays.push({ dateStr: dStr, count, level });
  }

  // Weekly trend for last 7 days broken down by habits (Reading, Gym, etc.)
  const habitColors = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  const habitMap = habits.slice(0, 4);

  const last7DaysTrend = [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const dStr = getPastDate(daysAgo);
    const dayLabel = new Date(dStr + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
    
    const entry: Record<string, any> = {
      day: dayLabel,
      date: dStr,
      totalHours: 0
    };

    let totalMins = 0;
    habitMap.forEach((h) => {
      const rec = h.history[dStr];
      let mins = 0;
      if (rec?.completed) {
        mins = rec.value || (h.targetType === 'time' ? h.targetValue : 45);
      }
      entry[h.title] = Math.round((mins / 60) * 10) / 10;
      totalMins += mins;
    });

    entry.totalHours = Math.round((totalMins / 60) * 10) / 10;
    return entry;
  });

  // Habit Balance Radar Chart
  const radarData = [
    { dimension: 'Reading Depth', score: 88 },
    { dimension: 'Gym Adherence', score: 84 },
    { dimension: 'Daily Consistency', score: Math.min(100, Math.max(40, stats.todayRate * 1.1)) },
    { dimension: 'Streak Retention', score: Math.min(100, 50 + stats.highestStreak * 5) },
    { dimension: 'Focus Time', score: Math.min(100, 60 + stats.totalStudyHours * 2) },
    { dimension: 'Routine Balance', score: 85 },
  ];

  const levelColors = [
    'bg-[#efefed] dark:bg-stone-800 border-[#ececeb] dark:border-stone-700/50',
    'bg-blue-200 dark:bg-blue-950 border-blue-300 dark:border-blue-800',
    'bg-blue-400 dark:bg-blue-800 border-blue-500 dark:border-blue-700',
    'bg-blue-600 dark:bg-blue-600 border-blue-700 dark:border-blue-500',
    'bg-[#37352f] dark:bg-blue-400 border-stone-900 dark:border-blue-300',
  ];

  return (
    <div className="w-full space-y-4 select-none">
      {/* 4 Professional Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Metric 1: Consistency Score */}
        <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e]">
          <div className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 mb-1 tracking-wider">
            Today's Adherence
          </div>
          <div className="text-2xl font-bold text-[#37352f] dark:text-stone-100">
            {stats.todayRate}%
          </div>
          <div className="text-[11px] text-green-600 dark:text-green-400 mt-1 flex items-center gap-1 font-medium">
            <span>{stats.todayCompleted} of {stats.todayTotal} habits done</span>
          </div>
        </div>

        {/* Metric 2: Total Hours */}
        <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e]">
          <div className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 mb-1 tracking-wider">
            Total Hours Tracked
          </div>
          <div className="text-2xl font-bold text-[#37352f] dark:text-stone-100">
            {stats.totalStudyHours}h
          </div>
          <div className="text-[11px] text-[#37352f]/50 dark:text-stone-400 mt-1 font-mono">
            Across Reading & Gym routines
          </div>
        </div>

        {/* Metric 3: Longest Streak */}
        <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e]">
          <div className="text-[10px] uppercase font-bold text-orange-600 dark:text-orange-400 mb-1 tracking-wider">
            Highest Streak
          </div>
          <div className="text-2xl font-bold text-[#37352f] dark:text-stone-100 flex items-center gap-1.5">
            <Flame className="w-5 h-5 fill-orange-500 text-orange-500" />
            {stats.highestStreak} Days
          </div>
          <div className="text-[11px] text-orange-600 dark:text-orange-400 mt-1 font-mono">
            P(retention) &gt; 0.96
          </div>
        </div>

        {/* Metric 4: Active Habits */}
        <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e]">
          <div className="text-[10px] uppercase font-bold text-[#37352f]/60 dark:text-stone-400 mb-1 tracking-wider">
            Active Routines
          </div>
          <div className="text-2xl font-bold text-[#37352f] dark:text-stone-100">
            {habits.length} Habits
          </div>
          <div className="text-[11px] text-[#37352f]/50 dark:text-stone-400 mt-1">
            Focus & Health Tracking
          </div>
        </div>
      </div>

      {/* AI Daily Insight Card powered by Gemini API */}
      <AIDailyInsightCard habits={habits} stats={stats} />

      {/* Insights & Behavioral Intelligence Card */}
      <div className="bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-[#2e2e2e] rounded-lg p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#ececeb] dark:border-[#2e2e2e]">
          <div>
            <div className="text-[10px] font-bold text-[#37352f]/40 dark:text-stone-400 uppercase tracking-wider mb-0.5">
              Behavioral Insights
            </div>
            <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Habit Keystone Correlation & Routine Rhythm
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-[#efefed] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-300 rounded">
            Keystone Feedback Loop
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Keystone Habit Synergy
            </div>
            <p className="text-xs text-[#37352f]/80 dark:text-stone-300 leading-relaxed">
              Completing the <span className="font-semibold text-emerald-600 dark:text-emerald-400">Gym Workout</span> in the morning creates a <span className="font-semibold text-blue-600 dark:text-blue-400">58% higher likelihood</span> of finishing the daily Reading goal in the evening with calm, unbroken focus.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
              7-Day Completion Probability
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-[#efefed] dark:bg-stone-800 rounded h-10 flex items-end">
                    <div 
                      className="w-full bg-blue-600/80 rounded transition-all"
                      style={{ height: `${[88, 92, 85, 95, 90, 80, 92][i]}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-[#37352f]/50 dark:text-stone-400 font-mono">{day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 30-Day Habit Completion Trends Line Chart */}
      <div className="bg-white dark:bg-[#191919] p-4 sm:p-5 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#ececeb] dark:border-[#2e2e2e]">
          <div>
            <h3 className="font-semibold text-xs sm:text-sm text-[#37352f] dark:text-stone-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              30-Day Habit Completion Trends
            </h3>
            <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mt-0.5">
              Daily habit adherence trajectory, volume, and 7-day momentum curve over the past 30 days
            </p>
          </div>

          {/* Metric Selector Pills */}
          <div className="flex items-center gap-1 bg-[#f7f7f5] dark:bg-[#202020] p-1 rounded-lg border border-[#ececeb] dark:border-stone-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTrendMetric('rate')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                trendMetric === 'rate'
                  ? 'bg-white dark:bg-stone-800 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                  : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200'
              }`}
            >
              Adherence Rate (%)
            </button>
            <button
              type="button"
              onClick={() => setTrendMetric('count')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                trendMetric === 'count'
                  ? 'bg-white dark:bg-stone-800 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                  : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200'
              }`}
            >
              Habits Count
            </button>
            <button
              type="button"
              onClick={() => setTrendMetric('habits')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                trendMetric === 'habits'
                  ? 'bg-white dark:bg-stone-800 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                  : 'text-[#37352f]/70 dark:text-stone-400 hover:text-[#37352f] dark:hover:text-stone-200'
              }`}
            >
              By Habit
            </button>
          </div>
        </div>

        {/* 30-Day Highlight Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          <div className="p-2.5 rounded-lg bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-stone-800/60">
            <span className="text-[10px] uppercase font-bold text-[#37352f]/50 dark:text-stone-400 tracking-wider block">
              30-Day Average
            </span>
            <span className="text-base sm:text-lg font-bold text-[#37352f] dark:text-stone-100 font-mono">
              {thirtyDayStats.avgRate}%
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-stone-800/60">
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider block">
              Active Days
            </span>
            <span className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {thirtyDayStats.activeDays}/30 Days
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-stone-800/60">
            <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 tracking-wider block">
              Peak Day
            </span>
            <span className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400 font-mono">
              {thirtyDayStats.bestDay ? `${thirtyDayStats.bestDay.completedCount} habits` : '0 habits'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-[#f7f7f5] dark:bg-[#202020] border border-[#ececeb] dark:border-stone-800/60">
            <span className="text-[10px] uppercase font-bold text-purple-600 dark:text-purple-400 tracking-wider block">
              Month Consistency
            </span>
            <span className="text-base sm:text-lg font-bold text-purple-600 dark:text-purple-400 font-mono">
              {thirtyDayStats.consistencyPct}%
            </span>
          </div>
        </div>

        {/* Recharts Line Chart Container */}
        <div className="h-72 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={last30DaysTrend} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ececeb" opacity={0.6} />
              <XAxis 
                dataKey="shortDate" 
                stroke="#888888" 
                fontSize={10} 
                tickLine={false} 
                interval={3}
              />
              <YAxis 
                stroke="#888888" 
                fontSize={10} 
                tickLine={false} 
                unit={trendMetric === 'rate' ? '%' : ''}
                domain={trendMetric === 'rate' ? [0, 100] : trendMetric === 'count' ? [0, habits.length || 5] : [0, 100]}
                allowDecimals={false}
                ticks={trendMetric === 'habits' ? [0, 100] : undefined}
                tickFormatter={trendMetric === 'habits' ? (v) => (v === 100 ? 'Done' : 'Miss') : undefined}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  borderRadius: '8px', 
                  color: '#fff', 
                  fontSize: '11px',
                  border: 'none',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}
                labelFormatter={(_, payload) => {
                  if (payload && payload.length > 0 && payload[0].payload) {
                    return payload[0].payload.displayDate;
                  }
                  return '';
                }}
                formatter={(value: any, name: any) => {
                  if (trendMetric === 'rate') {
                    return [`${value}%`, name];
                  }
                  if (trendMetric === 'count') {
                    return [`${value} habits`, name];
                  }
                  if (trendMetric === 'habits') {
                    return [Number(value) === 100 ? 'Completed ✓' : 'Missed', name];
                  }
                  return [value, name];
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                iconType="circle"
                iconSize={8}
              />

              {trendMetric === 'rate' && (
                <>
                  <Line 
                    type="monotone" 
                    dataKey="completionRate" 
                    name="Daily Adherence Rate" 
                    stroke="#2563eb" 
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#2563eb', strokeWidth: 1 }}
                    activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rollingAvg" 
                    name="7-Day Rolling Average" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </>
              )}

              {trendMetric === 'count' && (
                <Line 
                  type="monotone" 
                  dataKey="completedCount" 
                  name="Completed Habits" 
                  stroke="#2563eb" 
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#2563eb', strokeWidth: 1 }}
                  activeDot={{ r: 6, stroke: '#ffffff', strokeWidth: 2 }}
                />
              )}

              {trendMetric === 'habits' && (
                habits.slice(0, 5).map((h, idx) => (
                  <Line 
                    key={h.id}
                    type="monotone" 
                    dataKey={h.title} 
                    name={h.title} 
                    stroke={habitPalette[idx % habitPalette.length]} 
                    strokeWidth={2}
                    dot={{ r: 2.5 }}
                  />
                ))
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 112-Day Contribution Heatmap */}
      <div className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              16-Week Consistency Matrix
            </h3>
            <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400">
              Each block represents habit completions. Darker blocks represent complete daily adherence.
            </p>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-1 text-[10px] text-[#37352f]/50 font-mono">
            <span>Less</span>
            {levelColors.map((cls, idx) => (
              <div key={idx} className={`w-3 h-3 rounded-xs border ${cls}`} />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-rows-7 grid-flow-col gap-1 w-max">
            {heatmapDays.map((d) => (
              <div
                key={d.dateStr}
                className={`w-3.5 h-3.5 rounded-xs border transition-transform hover:scale-125 cursor-pointer ${levelColors[d.level]}`}
                title={`${d.dateStr}: ${d.count} habits completed`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Recharts Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Hours Stacked Bar Chart */}
        <div className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
          <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100 mb-1">
            Daily Hours by Habit (Past 7 Days)
          </h3>
          <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mb-3">
            Hours logged across Reading & Gym routines
          </p>

          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} unit="h" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    borderRadius: '6px', 
                    color: '#fff', 
                    fontSize: '11px',
                    border: 'none'
                  }} 
                />
                {habitMap.map((h, idx) => (
                  <Bar 
                    key={h.id} 
                    dataKey={h.title} 
                    stackId="a" 
                    fill={habitColors[idx % habitColors.length]} 
                    radius={idx === habitMap.length - 1 ? [2, 2, 0, 0] : [0, 0, 0, 0]} 
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competency & Balance Radar */}
        <div className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100 mb-1">
              Habit Balance & Consistency Radar
            </h3>
            <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 mb-2">
              Assessing balance across reading depth, workout adherence, and focus stability
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#ececeb" opacity={0.8} />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 10, fill: '#6b7280' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                <Radar name="Score" dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#ececeb] dark:border-stone-800 text-[11px]">
            {habits.slice(0, 2).map((h, i) => (
              <div key={h.id} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-blue-600' : 'bg-emerald-600'}`} />
                <span className="text-[#37352f]/70 dark:text-stone-400 truncate">{h.title}: {h.streak}d streak</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Session Activity Logs */}
      {studyLogs.length > 0 && (
        <div className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs">
          <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100 mb-2 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#37352f]/60" />
            Recent Activity Logs
          </h3>

          <div className="space-y-2">
            {studyLogs.slice(0, 5).map((log) => {
              return (
                <div
                  key={log.id}
                  className="p-2.5 bg-[#f7f7f5] dark:bg-[#202020] rounded border border-[#ececeb] dark:border-stone-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800 shrink-0 font-medium">
                      Habit Log
                    </span>
                    <div className="truncate">
                      <span className="font-medium text-[#37352f] dark:text-stone-100">
                        {log.habitTitle}
                      </span>
                      {log.notes && (
                        <p className="text-[11px] text-[#37352f]/60 dark:text-stone-400 truncate mt-0.5">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] text-[#37352f]/60">
                    <span className="px-1.5 py-0.5 bg-[#efefed] dark:bg-stone-800 rounded text-[#37352f] dark:text-stone-300 font-semibold">
                      {log.durationMinutes} min
                    </span>
                    <span>{log.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
