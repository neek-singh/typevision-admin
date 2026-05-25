'use client';

import React, { useEffect, use } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import LessonForm from '@/components/lessons/lesson-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

interface EditLessonPageProps {
  params: Promise<{ id: string }>;
}

export default function EditLessonPage({ params }: EditLessonPageProps) {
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
        <Skeleton className="h-[400px] w-full max-w-2xl rounded-2xl" />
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

  return (
    <div className="space-y-8 select-none text-left">
      {/* Back navigation */}
      <div>
        <Link
          href="/lessons"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-cyan-400 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </Link>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Edit Exercise</h1>
        <p className="text-xs text-slate-400 font-semibold">Modify exercise contents, catalog metadata, or difficulty tier scope settings.</p>
      </div>

      <LessonForm initialData={lesson} isEdit />
    </div>
  );
}
