'use client';

import React, { useEffect, use } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import UserProfileCard from '@/components/users/user-profile-card';
import { ArrowLeft, History, Zap, Target } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const { id } = use(params);
  const { 
    users, results, loadingUsers, loadingResults, 
    fetchUsers, fetchResults 
  } = useDashboardStore();

  useEffect(() => {
    fetchUsers();
    fetchResults();
  }, [fetchUsers, fetchResults]);

  const user = users.find((u) => u.id === id);
  const userResults = results.filter((r) => r.user_id === id);

  if (loadingUsers || loadingResults) {
    return (
      <div className="space-y-6 text-left">
        <Skeleton className="h-6 w-32 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-[400px] lg:col-span-1 rounded-2xl" />
          <Skeleton className="h-[400px] lg:col-span-2 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6 text-left py-12 text-center">
        <h2 className="text-xl font-bold text-white">Student Profile Not Found</h2>
        <p className="text-xs text-slate-400">The requested student user does not exist or was deleted.</p>
        <Link
          href="/users"
          className="inline-flex items-center gap-2 mt-4 px-4 py-2 text-xs font-bold text-cyan-400 border border-cyan-500/30 rounded-xl hover:bg-cyan-500/10 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Roster
        </Link>
      </div>
    );
  }

  // Calculate metrics
  const totalResults = userResults.length;
  const avgWpm = totalResults > 0 
    ? Math.round(userResults.reduce((acc, r) => acc + r.wpm, 0) / totalResults)
    : 0;
  const avgAccuracy = totalResults > 0 
    ? Math.round(userResults.reduce((acc, r) => acc + r.accuracy, 0) / totalResults)
    : 0;

  // Find unique completed lessons
  // In our DB, completing a lesson creates a progress row or counts as test attempts
  // Let's assume unique lesson completions count
  const completedLessons = new Set(userResults.map((r) => r.lessons?.title).filter(Boolean)).size;

  return (
    <div className="space-y-8 select-none text-left">
      {/* Back navigation */}
      <div>
        <Link
          href="/users"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-cyan-400 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to User Roster
        </Link>
      </div>

      {/* User profile layout card */}
      <UserProfileCard
        user={user}
        resultsCount={totalResults}
        avgWpm={avgWpm}
        avgAccuracy={avgAccuracy}
        lessonsCompleted={completedLessons}
      />

      {/* Typing Results Log */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-400" />
          Recent Attempts History
        </h3>

        <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 glow-indigo">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-white/10 bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Lesson Title</th>
                  <th className="py-4 px-6">Language</th>
                  <th className="py-4 px-6">Speed (WPM)</th>
                  <th className="py-4 px-6">Accuracy</th>
                  <th className="py-4 px-6">Mistakes</th>
                  <th className="py-4 px-6">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {userResults.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-semibold">
                      This student has not performed any typing exercises yet.
                    </td>
                  </tr>
                ) : (
                  userResults.map((result) => (
                    <tr key={result.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6 font-bold text-white">
                        {result.lessons?.title || 'Keyboard Practice'}
                      </td>
                      <td className="py-4 px-6 font-semibold uppercase tracking-wider text-xs">
                        {result.lessons?.language || 'English'}
                      </td>
                      <td className="py-4 px-6 font-black text-cyan-400 font-mono">
                        {result.wpm} <span className="text-[10px] text-slate-500 font-normal">WPM</span>
                      </td>
                      <td className="py-4 px-6 font-bold text-indigo-400 font-mono">
                        {result.accuracy}%
                      </td>
                      <td className="py-4 px-6 font-bold text-rose-400 font-mono">
                        {result.mistakes}
                      </td>
                      <td className="py-4 px-6 text-slate-400 text-xs">
                        {new Date(result.created_at).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
