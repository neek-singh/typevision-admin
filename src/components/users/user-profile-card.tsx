'use client';

import React, { useState } from 'react';
import { Shield, Ban, CheckCircle, Trash2, Zap, Target, BookOpen, Clock } from 'lucide-react';
import { PlatformUser, useDashboardStore } from '@/store/dashboard-store';
import { useRouter } from 'next/navigation';

interface UserProfileCardProps {
  user: PlatformUser;
  resultsCount: number;
  avgWpm: number;
  avgAccuracy: number;
  lessonsCompleted: number;
}

export default function UserProfileCard({
  user,
  resultsCount,
  avgWpm,
  avgAccuracy,
  lessonsCompleted,
}: UserProfileCardProps) {
  const { blockUser, deleteUser, updateSubscription } = useDashboardStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleBlock = async () => {
    setLoading(true);
    const isBlockedNow = user.role === 'blocked';
    await blockUser(user.id, !isBlockedNow);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to permanently delete this user account? This cannot be undone.')) {
      setLoading(true);
      const { error } = await deleteUser(user.id);
      setLoading(false);
      if (!error) {
        router.push('/users');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Profile Info & Actions */}
      <div className="lg:col-span-1 glass-panel rounded-2xl p-6 border border-white/5 glow-cyan space-y-6 text-left">
        <div className="flex flex-col items-center text-center space-y-4 border-b border-white/5 pb-6">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 flex items-center justify-center border border-cyan-500/30 text-cyan-300 font-bold uppercase tracking-wider text-2xl">
            {user.display_name?.slice(0, 2) || 'ST'}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">{user.display_name || 'Student'}</h2>
            <p className="text-xs text-slate-500 font-mono mt-1">{user.id}</p>
          </div>

          <div className="mt-2">
            {user.role === 'admin' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Shield className="h-3.5 w-3.5" /> Administrator
              </span>
            ) : user.role === 'blocked' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Ban className="h-3.5 w-3.5" /> Blocked Account
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle className="h-3.5 w-3.5" /> Active Student
              </span>
            )}
          </div>
        </div>

        {/* User Details */}
        <div className="space-y-4 text-xs font-semibold border-b border-white/5 pb-6">
          <div className="flex justify-between">
            <span className="text-slate-500">Email Address</span>
            <span className="text-white font-mono">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Subscription Plan</span>
            <span className="text-white capitalize font-bold">
              {user.subscription_plan || 'Free Practice'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Member Since</span>
            <span className="text-white">
              {new Date(user.created_at).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>

        {/* Admin Actions */}
        {user.role !== 'admin' && (
          <div className="space-y-3 pt-2">
            <button
              onClick={handleBlock}
              disabled={loading}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
                user.role === 'blocked'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
              }`}
            >
              {user.role === 'blocked' ? (
                <>
                  <CheckCircle className="h-4 w-4" /> Unblock Student Account
                </>
              ) : (
                <>
                  <Ban className="h-4 w-4" /> Block Student Account
                </>
              )}
            </button>

            <button
              onClick={handleDelete}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-rose-950/20 border border-rose-500/30 text-rose-500 hover:bg-rose-950/40 transition flex items-center justify-center gap-2"
            >
              <Trash2 className="h-4 w-4" /> Delete Student Account
            </button>

            {/* Subscription Management */}
            <div className="pt-4 border-t border-white/5 space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Manage Subscription Plan
              </label>
              <select
                value={user.subscription_plan || 'Free Practice'}
                onChange={async (e) => {
                  setLoading(true);
                  await updateSubscription(user.id, e.target.value);
                  setLoading(false);
                }}
                disabled={loading}
                className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-2 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="Free Practice">Free Practice</option>
                <option value="Daily Explorer">Daily Explorer</option>
                <option value="Elite Typist">Elite Typist</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Aggregate Metrics Grid */}
      <div className="lg:col-span-2 space-y-6">
        <h3 className="text-lg font-bold text-white text-left tracking-tight">Performance Summary</h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4 text-left">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Average Speed</span>
              <span className="text-2xl font-black text-white">{avgWpm} WPM</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4 text-left">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Average Accuracy</span>
              <span className="text-2xl font-black text-white">{avgAccuracy}%</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4 text-left">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Lessons Completed</span>
              <span className="text-2xl font-black text-white">{lessonsCompleted} lessons</span>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center gap-4 text-left">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Attempts</span>
              <span className="text-2xl font-black text-white">{resultsCount} runs</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
