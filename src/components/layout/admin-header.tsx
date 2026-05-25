'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useDashboardStore } from '@/store/dashboard-store';
import { User, LogOut, Menu, Bell, Check, ShieldAlert, Sparkles, UserPlus, Inbox } from 'lucide-react';

interface AdminHeaderProps {
  onMenuTrigger: () => void;
}

export default function AdminHeader({ onMenuTrigger }: AdminHeaderProps) {
  const router = useRouter();
  const { profile, signOut } = useAuthStore();
  const { notifications, fetchResults, fetchUsers, fetchSystemErrors, markNotificationAsRead, markAllNotificationsAsRead } = useDashboardStore();
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Initialize and load users, results, and system errors to generate notifications feed
  useEffect(() => {
    fetchResults();
    fetchUsers();
    fetchSystemErrors();
  }, [fetchResults, fetchUsers, fetchSystemErrors]);

  // Click outside to close notifications dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  const handleBellClick = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      router.push('/notifications');
    } else {
      setDropdownOpen(!dropdownOpen);
    }
  };

  const displayName = profile?.display_name || 'Admin Master';
  const email = profile?.email || 'admin@typingplatform.com';
  
  const unreadNotifications = notifications.filter((n) => !n.read);
  const unreadCount = unreadNotifications.length;

  return (
    <header className="h-16 border-b border-white/10 bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-40 shrink-0">
      {/* Mobile Hamburger menu triggers */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuTrigger}
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white focus:outline-none cursor-pointer"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        
        {/* Quick status details */}
        <div className="hidden sm:block text-left">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">ADMIN PANEL</span>
          <span className="text-xs text-slate-300 font-semibold block">Ecosystem Integrity Monitor</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Working Notifications center popover */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={handleBellClick}
            className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer relative ${
              dropdownOpen 
                ? 'border-cyan-400 text-white bg-slate-900 shadow-[0_0_15px_rgba(34,211,238,0.15)]' 
                : 'border-white/5 bg-slate-900/40 text-slate-400 hover:text-white hover:border-white/10'
            }`}
            aria-label="Toggle notifications feed"
          >
            <Bell className="h-4 w-4 animate-none" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.7)] animate-pulse" />
            )}
          </button>

          {/* Popover Dropdown Panel - 100% Mobile Responsive */}
          {dropdownOpen && (
            <div className="absolute right-[-12px] sm:right-0 mt-2.5 w-[calc(100vw-2rem)] sm:w-96 rounded-2xl border border-white/10 bg-slate-950/95 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-50 overflow-hidden text-left animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Header block */}
              <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/40 select-none">
                <div>
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">System Alerts</h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllNotificationsAsRead}
                    className="text-[9px] font-extrabold text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer uppercase tracking-widest transition"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Feed Content body */}
              <div className="max-h-[360px] overflow-y-auto divide-y divide-white/5 select-none">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center flex flex-col items-center justify-center gap-2">
                    <Inbox className="h-7 w-7 text-slate-600 animate-pulse" />
                    <p className="text-xs font-semibold text-slate-500">Your notifications feed is empty.</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    // Type-specific icons and colors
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
                        className={`p-3.5 flex items-start gap-3 hover:bg-white/5 transition cursor-pointer relative group ${
                          !n.read ? 'bg-cyan-400/[0.015]' : ''
                        }`}
                      >
                        {/* Unread Indicator Bar */}
                        {!n.read && (
                          <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
                        )}

                        <div className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 text-xs font-semibold ${iconColor}`}>
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[11px] font-extrabold truncate ${!n.read ? 'text-white' : 'text-slate-300'}`}>
                              {n.title}
                            </span>
                            <span className="text-[9px] text-slate-500 font-semibold shrink-0">
                              {new Date(n.time).toLocaleTimeString(undefined, {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-0.5 break-words">
                            {n.description}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-white/10" />

        {/* User Card info */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-white block">{displayName}</span>
            <span className="text-[10px] text-slate-500 font-semibold block leading-tight">{email}</span>
          </div>

          {/* User Icon Circle */}
          <div className="h-8 w-8 rounded-full border border-cyan-400/25 bg-slate-900 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.1)]">
            <User className="h-4 w-4" />
          </div>

          <div className="h-4 w-px bg-white/10 hidden sm:block" />

          {/* Quick Logout button */}
          <button
            onClick={handleLogout}
            className="flex items-center justify-center h-8 px-3 rounded-lg border border-red-500/20 bg-red-950/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 text-xs font-semibold gap-1.5 transition-all cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
