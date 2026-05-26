'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlatformLesson, useDashboardStore } from '@/store/dashboard-store';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface LessonFormProps {
  initialData?: PlatformLesson;
  isEdit?: boolean;
}

export default function LessonForm({ initialData, isEdit = false }: LessonFormProps) {
  const router = useRouter();
  const { createLesson, updateLesson } = useDashboardStore();

  const [title, setTitle] = useState(initialData?.title || '');
  const [language, setLanguage] = useState<'English' | 'Hindi'>(initialData?.language || 'English');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(initialData?.level || 'Beginner');
  const [type, setType] = useState<'theory' | 'practical'>(initialData?.type || 'practical');
  const [content, setContent] = useState(initialData?.content || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!title.trim()) {
      setError('Please enter a valid title.');
      return;
    }
    if (!content.trim()) {
      setError('Please enter practice content characters/text.');
      return;
    }

    setLoading(true);

    try {
      if (isEdit && initialData?.id) {
        const { error: err } = await updateLesson(initialData.id, {
          title,
          language,
          level,
          type,
          content,
        });
        if (err) throw err;
      } else {
        const { error: err } = await createLesson({
          title,
          language,
          level,
          type,
          content,
        });
        if (err) throw err;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/lessons');
      }, 1000);
    } catch (err: any) {
      console.error('Failed to submit lesson form:', err);
      setError(err?.message || 'Transaction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 border border-white/5 glow-cyan space-y-6 text-left max-w-2xl">
      <h2 className="text-xl font-bold text-white tracking-tight border-b border-white/5 pb-3">
        {isEdit ? 'Modify Exercise Details' : 'Configure New Exercise'}
      </h2>

      {/* Messages */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Exercise successfully saved! Redirecting to list...</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Exercise Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Home Row Basic Combinations"
            className="w-full px-4 py-2.5 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
          />
        </div>

        {/* Dropdowns group */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Lesson Type Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lesson Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="w-full px-4 py-2.5 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="practical">Practical (Typing Drill)</option>
              <option value="theory">Theory (Reading Block)</option>
            </select>
          </div>

          {/* Language selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Keyboard Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="w-full px-4 py-2.5 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (Remington)</option>
            </select>
          </div>

          {/* Difficulty Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Difficulty Tier</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as any)}
              className="w-full px-4 py-2.5 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Content Practice Text */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {type === 'theory' ? 'Theory Paragraph / Content' : 'Typing Drill Characters / Content'}
          </label>
          <textarea
            required
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={type === 'theory' ? 'Type or paste the theory content paragraph here...' : 'Type or paste the exact practice keys/sentences here...'}
            className="w-full px-4 py-2.5 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
          />
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
            {type === 'theory' 
              ? 'Make sure to format it cleanly. Students will read this theory content paragraph in their learning module.' 
              : 'Make sure to use correct characters. Students will need to type this sequence precisely character-by-character.'}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 transition flex items-center justify-center gap-2"
        >
          {loading ? 'Saving Changes...' : isEdit ? 'Update Exercise Data' : type === 'theory' ? 'Publish Theory Block' : 'Publish Typing Exercise'}
        </button>

        <button
          type="button"
          onClick={() => router.push('/lessons')}
          className="py-2.5 px-4 rounded-xl text-xs font-bold text-slate-400 border border-white/10 hover:bg-white/5 transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
