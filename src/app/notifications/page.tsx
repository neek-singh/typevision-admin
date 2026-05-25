'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDashboardStore } from '@/store/dashboard-store';
import { ArrowLeft, Bell, Check, ShieldAlert, Sparkles, UserPlus, Inbox } from 'lucide-react';
import Link from 'next/link';

export default function MobileNotificationsPage() {
  const router = useRouter();
  const { notifications, fetchResults, fetchUsers, fetchSystemErrors, markNotificationAsRead, markAllNotificationsAsRead } = useDashboardStore();

  // Load telemetry data to populate feed
  useEffect(() => {
    fetchResults();
    fetchUsers();
    fetchSystemErrors();
  }, [fetchResults, fetchUsers, fetchSystemErrors]);

  const unreadNotifications = notifications.filter((n) => !n.read);
  const unreadCount = unreadNotifications.length;

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-50 min-h-screen select-none text-left">
      {/* Mobile Sticky Sub-Header */}
      <div className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-white/10 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition cursor-pointer"
            aria-label="Go Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-extrabold text-white tracking-tight">Notifications</h1>
            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
              {unreadCount} unread system alert{unreadCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsAsRead}
            className="text-[10px] font-extrabold text-cyan-400 hover:text-cyan-300 hover:underline uppercase tracking-wider transition cursor-pointer"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto px-4 py-6 max-w-md mx-auto w-full">
        {notifications.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-4 bg-slate-900/10 border border-white/5 rounded-2xl p-6">
            <div className="h-16 w-16 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-slate-500 animate-pulse">
              <Inbox className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Inbox Zero</h3>
              <p className="text-xs text-slate-500 font-semibold">Your notifications feed is completely clear.</p>
            </div>
            <Link
              href="/dashboard"
              className="mt-2 inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition"
            >
              Go to Dashboard
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              // Icon and color mapping
              let Icon = Bell;
              let iconColor = 'text-slate-400 bg-slate-900 border-white/5';
              if (n.type === 'info') {
                Icon = UserPlus;
                iconColor = 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
              } else if (n.type === 'success') {
                Icon = Check;
                iconColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
              } else if (n.type === 'achievement') {
                Icon = Sparkles;
                iconColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
              } else if (n.type === 'alert') {
                Icon = ShieldAlert;
                iconColor = 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
              }

              return (
                <div
                  key={n.id}
                  onClick={() => markNotificationAsRead(n.id)}
                  className={`p-4 rounded-2xl border transition relative flex items-start gap-4 cursor-pointer ${
                    !n.read 
                      ? 'bg-cyan-500/[0.02] border-cyan-500/15 shadow-[0_0_15px_rgba(34,211,238,0.02)]' 
                      : 'bg-slate-900/20 border-white/5 hover:border-white/10'
                  }`}
                >
                  {/* Glowing left bar for unread notifications */}
                  {!n.read && (
                    <div className="absolute left-0 top-4 bottom-4 w-1 rounded-r bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.7)]" />
                  )}

                  <div className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 text-sm font-semibold shadow-inner ${iconColor}`}>
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className={`text-xs font-extrabold truncate ${!n.read ? 'text-white' : 'text-slate-300'}`}>
                        {n.title}
                      </span>
                      <span className="text-[9px] text-slate-500 font-bold shrink-0 uppercase tracking-wide">
                        {new Date(n.time).toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed break-words">
                      {n.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
