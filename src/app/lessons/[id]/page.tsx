'use client';

import React, { useEffect, use } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import { ArrowLeft, BookOpen, Edit, Globe, Award } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

interface LessonDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function LessonDetailPage({ params }: LessonDetailPageProps) {
  const { id } = use(params);
  const { lessons, loadingLessons, fetchLessons } = useDashboardStore();

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  const lesson = lessons.find((l) => l.id === id);

  if (loadingLessons) {
    return (
      <div className="space-y-6 text-left">
        <Skeleton className="h-6 w-32 rounded" />
        <Skeleton className="h-[300px] w-full max-w-2xl rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="space-y-6 text-left py-12 text-center">
        <h2 className="text-xl font-bold text-white">Exercise Not Found</h2>
        <p className="text-xs text-slate-400">The requested lesson exercise does not exist or has been deleted.</p>
        <Link
          href="/lessons"
          className="inline-flex items-center gap-2 mt-4 px-4 py-2 text-xs font-bold text-cyan-400 border border-cyan-500/30 rounded-xl hover:bg-cyan-500/10 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Directory
        </Link>
      </div>
    );
  }

  const charCount = lesson.content.length;
  const wordCount = Math.round(charCount / 5);

  return (
    <div className="space-y-8 select-none text-left">
      {/* Back navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/lessons"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-cyan-400 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </Link>

        <Link
          href={`/lessons/${lesson.id}/edit`}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition"
        >
          <Edit className="h-3.5 w-3.5" /> Modify Exercise
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-white/5 glow-emerald space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Chapter Title</span>
                <h1 className="text-2xl font-black text-white mt-1">{lesson.title}</h1>
              </div>
              <div className="flex gap-2">
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                  lesson.language === 'Hindi'
                    ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                    : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                }`}>
                  <Globe className="h-3.5 w-3.5" /> {lesson.language}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Award className="h-3.5 w-3.5" /> {lesson.level}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Full Practice Content</span>
              <div className="p-4 bg-slate-950/80 rounded-xl border border-white/5 font-mono text-sm leading-relaxed text-slate-300 whitespace-pre-wrap select-all selection:bg-cyan-500/30 selection:text-white">
                {lesson.content}
              </div>
            </div>
          </div>
        </div>

        {/* Info & Metrics Sidebar */}
        <div className="lg:col-span-1 glass-panel rounded-2xl p-6 border border-white/5 space-y-6">
          <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2">Exercise Metrics</h3>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Total Characters</span>
              <span className="text-white font-mono font-bold text-sm">{charCount} chars</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Estimated Words</span>
              <span className="text-white font-mono font-bold text-sm">{wordCount} words</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Estimated Run Time</span>
              <span className="text-white font-mono font-bold text-sm">
                {Math.round(wordCount / 40) || 1} min <span className="text-[10px] text-slate-500 font-normal">(@40 WPM)</span>
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white/5 p-4 border border-white/5 text-xs text-slate-400 font-semibold space-y-2">
            <h4 className="font-bold text-white uppercase tracking-wider text-[10px] text-cyan-400">Student System Notice</h4>
            <p className="leading-relaxed">
              This typing drill is live in student lists. Students using {lesson.language} keyboard layouts will practice this lesson under the {lesson.level} level difficulty selection tab.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
