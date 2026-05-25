'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  color: 'cyan' | 'indigo' | 'emerald' | 'purple' | 'rose' | 'amber';
}

export default function StatsCard({ title, value, description, icon: Icon, color }: StatsCardProps) {
  const colorMap = {
    cyan: {
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      text: 'text-cyan-400',
      glow: 'glow-cyan',
    },
    indigo: {
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
      text: 'text-indigo-400',
      glow: 'glow-indigo',
    },
    emerald: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      text: 'text-emerald-400',
      glow: 'glow-emerald',
    },
    purple: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
      text: 'text-purple-400',
      glow: 'glow-indigo', // indigo matches purple well
    },
    rose: {
      bg: 'bg-rose-500/10',
      border: 'border-rose-500/20',
      text: 'text-rose-400',
      glow: 'glow-rose',
    },
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      text: 'text-amber-400',
      glow: 'glow-rose',
    },
  };

  const scheme = colorMap[color] || colorMap.cyan;

  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl border border-white/5 bg-slate-900/40 p-5 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-white/10 group select-none",
      scheme.glow
    )}>
      {/* Dynamic Background subtle gradients */}
      <div className={cn(
        "absolute -right-4 -bottom-4 h-24 w-24 rounded-full opacity-10 blur-xl transition-all duration-300 group-hover:opacity-20",
        scheme.bg
      )} />

      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{title}</p>
          <h4 className="text-2xl font-extrabold text-white mt-0.5 tracking-tight">{value}</h4>
        </div>

        {/* Dynamic Icon */}
        <div className={cn(
          "h-10 w-10 rounded-xl border flex items-center justify-center transition-all duration-200 group-hover:scale-105",
          scheme.bg,
          scheme.border,
          scheme.text
        )}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {description && (
        <p className="text-[10px] text-slate-500 font-semibold tracking-wide mt-3.5 border-t border-white/5 pt-2.5">
          {description}
        </p>
      )}
    </div>
  );
}
