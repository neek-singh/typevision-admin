'use client';

import React, { useState } from 'react';
import { BookOpen, Edit, Trash2, Eye, Plus, Search, HelpCircle } from 'lucide-react';
import { PlatformLesson, useDashboardStore } from '@/store/dashboard-store';
import Link from 'next/link';

interface LessonsTableProps {
  lessons: PlatformLesson[];
}

export default function LessonsTable({ lessons }: LessonsTableProps) {
  const { deleteLesson } = useDashboardStore();
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState<'all' | 'English' | 'Hindi'>('all');
  const [filterLevel, setFilterLevel] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [actionLessonId, setActionLessonId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to permanently delete this lesson? It will remove progress records matching it.')) {
      setActionLessonId(id);
      await deleteLesson(id);
      setActionLessonId(null);
    }
  };

  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch = lesson.title?.toLowerCase().includes(search.toLowerCase());
    const matchesLang = filterLang === 'all' || lesson.language === filterLang;
    const matchesLevel = filterLevel === 'all' || lesson.level === filterLevel;
    return matchesSearch && matchesLang && matchesLevel;
  });

  return (
    <div className="space-y-6">
      {/* Filters and Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by lesson title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={filterLang}
              onChange={(e) => setFilterLang(e.target.value as any)}
              className="px-3 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="all">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi (Remington)</option>
            </select>

            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value as any)}
              className="px-3 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="all">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <Link
          href="/lessons/create"
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition duration-200"
        >
          <Plus className="h-4 w-4" /> Create New Exercise
        </Link>
      </div>

      {/* Roster Grid / Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 glow-emerald">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left text-sm text-slate-300">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Lesson Title</th>
                <th className="py-4 px-6">Keyboard Language</th>
                <th className="py-4 px-6">Difficulty Scope</th>
                <th className="py-4 px-6">Content Preview</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLessons.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 font-semibold">
                    No configured chapters match search or filter query.
                  </td>
                </tr>
              ) : (
                filteredLessons.map((lesson) => (
                  <tr key={lesson.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 px-6 font-bold text-white">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="block text-sm">{lesson.title}</span>
                          <span className="text-[10px] text-slate-500 font-mono block">{lesson.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        lesson.language === 'Hindi'
                          ? 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                          : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                      }`}>
                        {lesson.language}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        lesson.level === 'Beginner'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : lesson.level === 'Intermediate'
                          ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      }`}>
                        {lesson.level}
                      </span>
                    </td>
                    <td className="py-4 px-6 max-w-xs truncate text-xs font-mono text-slate-500">
                      {lesson.content}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/lessons/${lesson.id}`}
                          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-cyan-400 transition"
                          title="Preview Exercise Layout"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>

                        <Link
                          href={`/lessons/${lesson.id}/edit`}
                          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-indigo-400 transition"
                          title="Modify Exercise Details"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>

                        <button
                          onClick={() => handleDelete(lesson.id)}
                          disabled={actionLessonId === lesson.id}
                          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-rose-500 transition disabled:opacity-50"
                          title="Remove Exercise"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
