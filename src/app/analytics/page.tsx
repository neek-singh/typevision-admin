'use client';

import React, { useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import { Shield, BarChart3, TrendingUp, Award, Clock } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const AnalyticsChart = dynamic(() => import('@/components/analytics/analytics-chart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[340px] w-full rounded-2xl animate-pulse" />
});

const PerformanceChart = dynamic(() => import('@/components/analytics/performance-chart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[340px] w-full rounded-2xl animate-pulse" />
});

export default function AnalyticsPage() {
  const { results, fetchResults, loadingResults } = useDashboardStore();

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Aggregate stats
  const totalAttempts = results.length;
  
  // Group results by day for charts
  const getAggregatedDailyMetrics = () => {
    if (results.length === 0) return [];
    
    const dailyMap = new Map<string, { tests: number; wpmSum: number; accSum: number; mistSum: number }>();
    const sorted = [...results].sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    sorted.slice(-100).forEach((r) => {
      const dateStr = new Date(r.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      });
      const active = dailyMap.get(dateStr) || { tests: 0, wpmSum: 0, accSum: 0, mistSum: 0 };
      dailyMap.set(dateStr, {
        tests: active.tests + 1,
        wpmSum: active.wpmSum + r.wpm,
        accSum: active.accSum + r.accuracy,
        mistSum: active.mistSum + r.mistakes,
      });
    });

    return Array.from(dailyMap.entries()).map(([name, val]) => ({
      name,
      tests: val.tests,
      wpm: Math.round(val.wpmSum / val.tests),
      accuracy: Math.round(val.accSum / val.tests),
      mistakes: Math.round((val.mistSum / val.tests) * 10) / 10,
    })).slice(-7);
  };

  const chartPoints = getAggregatedDailyMetrics();

  // Language Breakdown
  const englishAttempts = results.filter((r) => r.lessons?.language === 'English');
  const hindiAttempts = results.filter((r) => r.lessons?.language === 'Hindi');

  const englishWpm = englishAttempts.length > 0
    ? Math.round(englishAttempts.reduce((acc, r) => acc + r.wpm, 0) / englishAttempts.length)
    : 0;

  const hindiWpm = hindiAttempts.length > 0
    ? Math.round(hindiAttempts.reduce((acc, r) => acc + r.wpm, 0) / hindiAttempts.length)
    : 0;

  // Level Breakdown
  const levels = {
    Beginner: results.filter((r) => r.lessons?.level === 'Beginner').length,
    Intermediate: results.filter((r) => r.lessons?.level === 'Intermediate').length,
    Advanced: results.filter((r) => r.lessons?.level === 'Advanced').length,
  };

  return (
    <div className="space-y-8 select-none text-left">
      {/* Header Info Block */}
      <div className="flex flex-col gap-1 border-b border-white/5 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Ecosystem Analytics</h1>
        <p className="text-xs text-slate-400 font-semibold">Aggregated metrics, language speed comparisons, and progression indices.</p>
      </div>

      {loadingResults ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-[340px] w-full rounded-2xl animate-pulse" />
          <Skeleton className="h-[340px] w-full rounded-2xl animate-pulse" />
        </div>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <AnalyticsChart data={chartPoints} />
            <PerformanceChart data={chartPoints} />
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Language Breakdown */}
            <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-cyan-400" />
                Language Speed Metrics
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">English Practice (Avg Speed)</span>
                  <span className="text-white font-mono font-bold">{englishWpm} WPM</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-cyan-400 h-full" style={{ width: `${Math.min(englishWpm, 100)}%` }} />
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-400">Hindi Practice (Avg Speed)</span>
                  <span className="text-white font-mono font-bold">{hindiWpm} WPM</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full" style={{ width: `${Math.min(hindiWpm, 100)}%` }} />
                </div>
              </div>
            </div>

            {/* Level splits */}
            <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2 flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-400" />
                Difficulty Tier Volume
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Beginner Level</span>
                  <span className="text-white font-mono font-bold">{levels.Beginner} attempts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Intermediate Level</span>
                  <span className="text-white font-mono font-bold">{levels.Intermediate} attempts</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Advanced Level</span>
                  <span className="text-white font-mono font-bold">{levels.Advanced} attempts</span>
                </div>
              </div>
            </div>

            {/* General Engagement */}
            <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2 flex items-center gap-2">
                <Clock className="h-4 w-4 text-purple-400" />
                Ecosystem engagement
              </h3>
              <div className="space-y-3 text-xs font-semibold">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase tracking-wider block">Global Typing Attempts</span>
                  <span className="text-xl font-black text-white block mt-0.5">{totalAttempts} runs completed</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase tracking-wider block">Avg Mistakes Volume</span>
                  <span className="text-sm font-extrabold text-slate-300 block mt-0.5">
                    {totalAttempts > 0 
                      ? (results.reduce((acc, r) => acc + r.mistakes, 0) / totalAttempts).toFixed(1) 
                      : 0} errors per run
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
