'use client';

import React, { useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const LessonsTable = dynamic(() => import('@/components/lessons/lessons-table'), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl animate-pulse" />
      <Skeleton className="h-[400px] w-full rounded-2xl animate-pulse" />
    </div>
  )
});

export default function LessonsAdminPage() {
  const { lessons, loadingLessons, fetchLessons } = useDashboardStore();

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  return (
    <div className="space-y-8 select-none text-left">
      {/* Header Info Block */}
      <div className="flex flex-col gap-1 border-b border-white/5 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Lesson Directory</h1>
        <p className="text-xs text-slate-400 font-semibold">Publish new exercises, modify difficulty configurations, and catalog Remington Hindi & English drills.</p>
      </div>

      {loadingLessons ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-2xl animate-pulse" />
        </div>
      ) : (
        <LessonsTable lessons={lessons} />
      )}
    </div>
  );
}
