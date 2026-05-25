'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Keyboard, Lock, Mail, ShieldAlert } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, user, loading, initialize, initialized } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (initialized && user) {
      router.push('/dashboard');
    }
  }, [user, initialized, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    try {
      const res = await signIn(email, password);
      if (res.error) {
        setErrorMsg(res.error.message || 'Invalid credentials or access denied.');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setErrorMsg('An unexpected error occurred. Please try again.');
    }
  };

  if (!initialized) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4 bg-slate-950 min-h-screen">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(34,211,238,0.2)]"></div>
        <p className="text-xs text-slate-400 font-semibold tracking-wider animate-pulse">Initializing Administrative Terminal...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 px-4 sm:px-6 lg:px-8 overflow-hidden select-none">
      {/* Dynamic Background Glow circles */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-[350px] w-[500px] rounded-full bg-cyan-500/5 blur-[120px] opacity-75"></div>
      <div className="absolute bottom-1/4 left-1/3 -z-10 h-[250px] w-[400px] rounded-full bg-indigo-600/5 blur-[120px] opacity-65"></div>

      <div className="w-full max-w-md space-y-8 relative">
        {/* Core panel frame */}
        <div className="rounded-3xl border border-white/5 bg-slate-900/35 p-8 sm:p-10 shadow-2xl backdrop-blur-md">
          {/* Logo brand plate */}
          <div className="text-center space-y-2.5">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)] animate-pulse">
              <Keyboard className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-extrabold tracking-wider text-cyan-400">
              TYPING<span className="text-white">ADMIN</span>
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              Ecosystem Control Console & Performance Auditing
            </p>
          </div>

          {/* Form and actions */}
          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {/* Warning block */}
            {errorMsg && (
              <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4 text-xs text-rose-400 animate-in fade-in slide-in-from-top-1 duration-200">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@typingplatform.com"
                  className="w-full rounded-xl border border-white/10 bg-slate-950 pl-10 pr-4 py-3.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-slate-950 pl-10 pr-4 py-3.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-xs font-bold rounded-xl text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 hover:shadow-[0_0_20px_rgba(34,211,238,0.25)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all duration-200"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                  <span>Checking Permissions...</span>
                </>
              ) : (
                <span>Access Console</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
