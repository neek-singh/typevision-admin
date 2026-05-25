'use client';

import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

interface AnalyticsChartProps {
  data: Array<{
    name: string;
    tests: number;
    wpm: number;
  }>;
}

export default function AnalyticsChart({ data }: AnalyticsChartProps) {
  const chartData = data.length > 0 ? data : [
    { name: 'Mon', tests: 4, wpm: 42 },
    { name: 'Tue', tests: 7, wpm: 45 },
    { name: 'Wed', tests: 5, wpm: 43 },
    { name: 'Thu', tests: 12, wpm: 48 },
    { name: 'Fri', tests: 8, wpm: 46 },
    { name: 'Sat', tests: 15, wpm: 52 },
    { name: 'Sun', tests: 10, wpm: 50 },
  ];

  return (
    <div className="rounded-2xl border border-white/5 bg-slate-900/20 p-6 shadow-xl backdrop-blur-sm space-y-4 text-left">
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-white tracking-wide">Ecosystem Performance Progression</h3>
        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Historical daily completions & speed averages</p>
      </div>

      <div className="h-[280px] w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorTests" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorWpm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#64748b" 
              tickLine={false} 
              axisLine={false}
              dy={10}
            />
            <YAxis 
              stroke="#64748b" 
              tickLine={false} 
              axisLine={false} 
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#090d16', 
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff'
              }} 
            />
            <Area 
              type="monotone" 
              dataKey="tests" 
              name="Tests Completed"
              stroke="#22d3ee" 
              fillOpacity={1} 
              fill="url(#colorTests)" 
              strokeWidth={2}
            />
            <Area 
              type="monotone" 
              dataKey="wpm" 
              name="Avg WPM Speed"
              stroke="#6366f1" 
              fillOpacity={1} 
              fill="url(#colorWpm)" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
