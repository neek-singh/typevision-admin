'use client';

import React from 'react';
import { PlatformResult } from '@/store/dashboard-store';
import { Zap, Target, BookOpen, Clock } from 'lucide-react';
import Link from 'next/link';

interface ActivityFeedProps {
  results: PlatformResult[];
  loading: boolean;
}

export default function ActivityFeed({ results, loading }: ActivityFeedProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-white/5 bg-slate-900/20 p-6 space-y-4">
        <div className="h-5 w-40 bg-slate-800 rounded animate-pulse" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 w-full bg-slate-900/50 rounded-xl border border-white/5 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const recentResults = results.slice(0, 5);

  return (
    <div className="rounded-2xl border border-white/5 bg-slate-900/20 p-6 shadow-xl backdrop-blur-sm space-y-5 text-left">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h3 className="text-sm font-bold text-white tracking-wide">Live Platform Activity</h3>
        <Link 
          href="/results"
          className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-widest"
        >
          View Log
        </Link>
      </div>

      {recentResults.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <Clock className="h-8 w-8 text-slate-600 mx-auto" />
          <p className="text-xs text-slate-400">No active practice logs registered yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recentResults.map((res) => {
            const userName = res.users?.display_name || 'Student';
            const userEmail = res.users?.email || 'N/A';
            const lessonTitle = res.lessons?.title || 'Quick Practice';
            const isHindi = res.lessons?.language === 'Hindi';

            return (
              <div 
                key={res.id} 
                className="rounded-xl border border-white/5 bg-slate-900/40 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-white/10 hover:bg-slate-900/60 transition-all group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {/* Status Indicator */}
                  <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
                    isHindi 
                      ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' 
                      : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  }`}>
                    {isHindi ? 'HI' : 'EN'}
                  </div>

                  <div className="min-w-0 text-left">
                    <p className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors truncate">
                      {userName}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium truncate">
                      Completed: <span className="text-slate-300 font-semibold">{lessonTitle}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold justify-end">
                  <div className="flex items-center gap-1 text-cyan-400" title="Speed">
                    <Zap className="h-3.5 w-3.5" />
                    <span>{res.wpm} <span className="text-[9px] font-medium text-slate-500">WPM</span></span>
                  </div>
                  <div className="flex items-center gap-1 text-emerald-400" title="Accuracy">
                    <Target className="h-3.5 w-3.5" />
                    <span>{res.accuracy}%</span>
                  </div>
                  <span className="text-[9px] text-slate-500 font-semibold shrink-0">
                    {new Date(res.created_at).toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
