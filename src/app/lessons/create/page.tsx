'use client';

import React from 'react';
import LessonForm from '@/components/lessons/lesson-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CreateLessonPage() {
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
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Create Exercise</h1>
        <p className="text-xs text-slate-400 font-semibold">Publish a new Remington Hindi or standard English typing exercise into the active course catalogs.</p>
      </div>

      <LessonForm />
    </div>
  );
}
