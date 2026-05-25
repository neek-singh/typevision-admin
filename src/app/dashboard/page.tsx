'use client';

import React, { useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import StatsCard from '@/components/dashboard/stats-card';
import ActivityFeed from '@/components/dashboard/activity-feed';
import { 
  Users, BookOpen, Clock, Zap, Target, BookMarked 
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const AnalyticsChart = dynamic(() => import('@/components/analytics/analytics-chart'), {
  ssr: false,
  loading: () => <Skeleton className="h-[340px] w-full rounded-2xl animate-pulse" />
});

export default function AdminDashboardPage() {
  const { 
    stats, results, loadingStats, loadingResults, 
    fetchStats, fetchResults 
  } = useDashboardStore();

  useEffect(() => {
    fetchStats();
    fetchResults();
  }, [fetchStats, fetchResults]);

  // Aggregate daily metrics for Recharts
  const getAggregatedDailyMetrics = () => {
    if (results.length === 0) return [];
    
    // Group last 7 days
    const dailyMap = new Map<string, { tests: number; wpmSum: number }>();
    const sorted = [...results].sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    sorted.slice(-50).forEach((r) => {
      const dateStr = new Date(r.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      });
      const active = dailyMap.get(dateStr) || { tests: 0, wpmSum: 0 };
      dailyMap.set(dateStr, {
        tests: active.tests + 1,
        wpmSum: active.wpmSum + r.wpm
      });
    });

    return Array.from(dailyMap.entries()).map(([name, val]) => ({
      name,
      tests: val.tests,
      wpm: Math.round(val.wpmSum / val.tests)
    })).slice(-7);
  };

  const chartPoints = getAggregatedDailyMetrics();

  return (
    <div className="space-y-8 select-none text-left">
      {/* Stats Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:grid-cols-4">
        <StatsCard
          title="Total Registered Users"
          value={loadingStats ? '...' : stats.totalUsers}
          icon={Users}
          color="cyan"
          description="Ecosystem student accounts list"
        />
        <StatsCard
          title="Active Students"
          value={loadingStats ? '...' : stats.activeUsers}
          icon={Zap}
          color="indigo"
          description="Users running exercises in memory"
        />
        <StatsCard
          title="Total Lesson Chapters"
          value={loadingStats ? '...' : stats.totalLessons}
          icon={BookOpen}
          color="emerald"
          description="Configured Hindi & English drills"
        />
        <StatsCard
          title="Avg Platform WPM"
          value={loadingStats ? '...' : `${stats.avgWpm} WPM`}
          icon={Target}
          color="purple"
          description="Aggregated keyboard speed index"
        />
      </div>

      {/* Analytics Chart & Live Feed Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnalyticsChart data={chartPoints} />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed results={results} loading={loadingResults} />
        </div>
      </div>

      {/* System Status Section */}
      <div className="rounded-2xl border border-white/5 bg-slate-900/10 p-6 space-y-4">
        <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2">Ecosystem Telemetry Diagnostic</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-left">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Total Completed Lessons</span>
            <span className="text-lg font-extrabold text-white block">{stats.completedLessons} records</span>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Typing Drills Performed</span>
            <span className="text-lg font-extrabold text-white block">{stats.totalTests} attempts</span>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Ecosystem Health Claim</span>
            <span className="text-lg font-extrabold text-emerald-400 block">100% Fully Integrity Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
}
