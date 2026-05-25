'use client';

import React, { useEffect, useState } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import { History, Search, Zap, Target, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ResultsAdminPage() {
  const { results, loadingResults, fetchResults } = useDashboardStore();
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState<'all' | 'English' | 'Hindi'>('all');

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const filteredResults = React.useMemo(() => {
    const searchLower = search.toLowerCase().trim();
    if (!searchLower && filterLang === 'all') return results;

    return results.filter((result) => {
      const studentName = result.users?.display_name || '';
      const studentEmail = result.users?.email || '';
      const lessonTitle = result.lessons?.title || '';
      
      const matchesSearch = 
        !searchLower ||
        studentName.toLowerCase().includes(searchLower) ||
        studentEmail.toLowerCase().includes(searchLower) ||
        lessonTitle.toLowerCase().includes(searchLower);

      const matchesLang = filterLang === 'all' || result.lessons?.language === filterLang;

      return matchesSearch && matchesLang;
    });
  }, [results, search, filterLang]);

  return (
    <div className="space-y-8 select-none text-left">
      {/* Header Info Block */}
      <div className="flex flex-col gap-1 border-b border-white/5 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Ecosystem Attempt Logs</h1>
        <p className="text-xs text-slate-400 font-semibold">Monitor typing results, user speeds, error ratios, and lesson completion streams across the platform.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by student display name, email, or exercise..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value as any)}
            className="w-full sm:w-48 px-3 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
          >
            <option value="all">All Languages</option>
            <option value="English">English Only</option>
            <option value="Hindi">Hindi Only</option>
          </select>
        </div>
      </div>

      {loadingResults ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-2xl animate-pulse" />
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 glow-indigo">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-white/10 bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Student User</th>
                  <th className="py-4 px-6">Lesson Title</th>
                  <th className="py-4 px-6">Language</th>
                  <th className="py-4 px-6">Typing Speed</th>
                  <th className="py-4 px-6">Accuracy</th>
                  <th className="py-4 px-6">Mistakes</th>
                  <th className="py-4 px-6">Attempt Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500 font-semibold">
                      No matching student results found.
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((result) => (
                    <tr key={result.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 px-6 font-bold text-white">
                        <div>
                          <span className="block text-sm">{result.users?.display_name || 'Deleted Student'}</span>
                          <span className="text-[10px] text-slate-500 font-semibold block">{result.users?.email || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-white">
                        {result.lessons?.title || 'General Exercise'}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          result.lessons?.language === 'Hindi'
                            ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                            : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                        }`}>
                          {result.lessons?.language || 'English'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-black text-cyan-400 font-mono">
                        <span className="flex items-center gap-1">
                          <Zap className="h-3.5 w-3.5" />
                          {result.wpm} <span className="text-[10px] text-slate-500 font-normal">WPM</span>
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-indigo-400 font-mono">
                        <span className="flex items-center gap-1">
                          <Target className="h-3.5 w-3.5" />
                          {result.accuracy}%
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-rose-400 font-mono">
                        {result.mistakes}
                      </td>
                      <td className="py-4 px-6 text-slate-400 text-xs">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(result.created_at).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
