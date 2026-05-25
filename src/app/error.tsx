'use client';

import React, { useEffect, useState } from 'react';
import { AlertOctagon, RotateCcw, Terminal, ShieldAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/auth-store';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootErrorBoundary({ error, reset }: ErrorProps) {
  const [logged, setLogged] = useState(false);
  const [loggingError, setLoggingError] = useState<string | null>(null);

  useEffect(() => {
    // Attempt to log error to database telemetry
    const logErrorToDatabase = async () => {
      try {
        const userId = useAuthStore.getState().user?.id || null;
        const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

        const { error: dbErr } = await supabase
          .from('system_errors')
          .insert([
            {
              error_message: error.message || 'Unknown runtime render crash',
              stack_trace: error.stack || null,
              pathname: pathname || null,
              user_id: userId,
            }
          ]);

        if (dbErr) {
          console.error('Failed to dispatch database error log:', dbErr);
          setLoggingError(dbErr.message);
        } else {
          setLogged(true);
        }
      } catch (err: any) {
        console.error('Unhandled logging exception:', err);
        setLoggingError(err?.message || String(err));
      }
    };

    logErrorToDatabase();
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-950 min-h-screen text-slate-50 relative overflow-hidden select-none">
      {/* Dynamic Grid Background Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30"></div>

      {/* Decorative Glow Spots */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -z-10 h-[350px] w-[350px] rounded-full bg-red-500/10 blur-[100px] animate-pulse"></div>

      <div className="w-full max-w-xl relative bg-slate-900/40 border border-white/5 backdrop-blur-md rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_0_50px_rgba(239,68,68,0.05)] border-red-500/10">
        
        {/* Header Icon Block */}
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400 border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-bounce">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              System Runtime Crash
            </h1>
            <p className="text-xs text-slate-400 font-medium">An unexpected exception was caught in the layout render tree.</p>
          </div>
        </div>

        {/* Console Box */}
        <div className="rounded-xl border border-white/5 bg-slate-950 p-4 space-y-3 font-mono text-left relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] text-red-400 font-bold flex items-center gap-1.5 uppercase tracking-wider">
              <Terminal className="h-3 w-3 animate-pulse" /> Diagnostic Stream
            </span>
            <span className="text-[9px] text-slate-500">v0.1.0-Telemetry</span>
          </div>
          <div className="space-y-2 text-xs">
            <p className="text-red-300 font-semibold leading-relaxed">
              <span className="text-slate-500">Error:</span> {error.message || 'Unhandled exception in React execution context.'}
            </p>
            {error.stack && (
              <pre className="text-[10px] text-slate-400 max-h-32 overflow-y-auto whitespace-pre-wrap select-text leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
                {error.stack.split('\n').slice(0, 4).join('\n')}
              </pre>
            )}
          </div>
        </div>

        {/* Telemetry Status Bar */}
        <div className="flex items-center justify-between text-[10px] border-t border-b border-white/5 py-3 text-slate-400 px-1 font-semibold">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-slate-500" />
            <span>Automatic Sync:</span>
          </div>
          {logged ? (
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Error Logged to Database Telemetry
            </span>
          ) : loggingError ? (
            <span className="text-amber-400">Offline (Log Failed: {loggingError})</span>
          ) : (
            <span className="text-slate-500 animate-pulse">Transmitting telemetry payload...</span>
          )}
        </div>

        {/* Action Panel */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-xs font-bold text-white rounded-xl shadow-[0_0_20px_rgba(239,68,68,0.2)] hover:shadow-[0_0_25px_rgba(239,68,68,0.3)] transition-all duration-300 border border-red-500/20 active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" /> Reset Layout Tree & Retry
          </button>
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-bold text-slate-400 hover:text-white border border-white/5 hover:border-white/10 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition duration-200"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
