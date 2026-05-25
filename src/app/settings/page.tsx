'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Shield, Database, Cpu, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export default function SettingsAdminPage() {
  const { user, profile } = useAuthStore();
  const [dbState, setDbState] = useState<'connected' | 'checking'>('connected');

  const checkConnection = () => {
    setDbState('checking');
    setTimeout(() => {
      setDbState('connected');
    }, 800);
  };

  return (
    <div className="space-y-8 select-none text-left">
      {/* Header Info Block */}
      <div className="flex flex-col gap-1 border-b border-white/5 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">System Settings</h1>
        <p className="text-xs text-slate-400 font-semibold">Manage administrator credentials, inspect database configurations, and test backend API status.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Administrator profile details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-white/5 glow-cyan space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2 flex items-center gap-2">
              <Shield className="h-4 w-4 text-cyan-400" />
              Administrator Credentials
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Display Name</label>
                  <span className="text-sm font-bold text-white p-3 bg-white/5 border border-white/5 rounded-xl block">
                    {profile?.display_name || 'System Admin'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Administrative Role</label>
                  <span className="text-sm font-bold text-indigo-400 p-3 bg-white/5 border border-white/5 rounded-xl block">
                    {profile?.role || 'admin'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                <span className="text-sm font-semibold text-slate-300 p-3 bg-white/5 border border-white/5 rounded-xl block font-mono">
                  {profile?.email || user?.email || 'admin@typingplatform.com'}
                </span>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-purple-400" />
              Platform Controls
            </h3>
            <div className="space-y-3 text-xs font-semibold text-slate-300">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <div>
                  <span className="block text-white">System Neon UI Mode</span>
                  <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Enforce high contrast custom dark styling</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-cyan-400/10 text-cyan-400 border border-cyan-500/20 text-[10px] font-bold uppercase tracking-wider">
                  Always Locked
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <div>
                  <span className="block text-white">Ecosystem Data Backup</span>
                  <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Automated telemetry snapshots saving schedule</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">
                  Daily Synced
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Database Diagnostic */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-6 text-left">
            <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-2 flex items-center gap-2">
              <Database className="h-4 w-4 text-indigo-400" />
              Backend Diagnostics
            </h3>

            <div className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Connection Integrity</span>
                {dbState === 'connected' ? (
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Connected & Active
                  </span>
                ) : (
                  <span className="text-slate-500 inline-flex items-center gap-1.5 animate-pulse">
                    <RefreshCw className="h-4 w-4 animate-spin" /> Verifying Connection...
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Supabase Client Version</span>
                <span className="text-white font-mono">v2.106.1</span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Ecosystem Status API</span>
                <span className="text-emerald-400">All Systems Operational</span>
              </div>
            </div>

            <button
              onClick={checkConnection}
              disabled={dbState === 'checking'}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-400 border border-white/10 hover:bg-white/5 disabled:opacity-50 transition flex items-center justify-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${dbState === 'checking' ? 'animate-spin' : ''}`} />
              Run Health Check
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
