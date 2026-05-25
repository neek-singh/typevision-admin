'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Users, BookOpen, Clock, 
  BarChart3, Settings, Keyboard, ChevronLeft, ChevronRight, School 
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SidebarProps {
  className?: string;
}

export default function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Organizations', href: '/organizations', icon: School },
    { name: 'Users', href: '/users', icon: Users },
    { name: 'Lessons', href: '/lessons', icon: BookOpen },
    { name: 'Results Log', href: '/results', icon: Clock },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <aside 
      className={cn(
        "hidden md:flex flex-col border-r border-white/10 bg-slate-950/80 backdrop-blur-md transition-all duration-300 relative shrink-0 z-50",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Collapse Toggle Trigger */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute top-5 -right-3 h-6 w-6 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 transition-all cursor-pointer z-50 shadow-md"
        aria-label="Toggle Navigation Panel"
      >
        {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      {/* Sidebar Header Brand block */}
      <div className={cn("h-16 flex items-center px-4 border-b border-white/10 shrink-0 select-none", collapsed ? "justify-center" : "justify-between")}>
        <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-widest text-cyan-400">
          <Keyboard className="h-5 w-5 animate-pulse shrink-0" />
          {!collapsed && (
            <span className="text-sm font-extrabold transition-opacity duration-200">
              TYPING<span className="text-white">ADMIN</span>
            </span>
          )}
        </Link>
      </div>

      {/* Navigation Matrix */}
      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3.5 rounded-xl border px-3.5 py-3 text-xs font-semibold tracking-wide transition-all select-none duration-150",
                isActive
                  ? "bg-cyan-500/10 text-cyan-400 border-white/5 shadow-[0_0_15px_rgba(34,211,238,0.1)] font-extrabold"
                  : "text-slate-400 border-transparent hover:bg-white/5 hover:text-white"
              )}
              title={collapsed ? item.name : undefined}
            >
              <Icon className={cn("h-4 w-4 shrink-0 transition-transform", isActive && "scale-110 text-cyan-400")} />
              {!collapsed && (
                <span className="truncate transition-opacity duration-200">{item.name}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Meta indicator */}
      {!collapsed && (
        <div className="p-4 border-t border-white/10 select-none text-[10px] text-slate-500 font-bold tracking-wider text-center shrink-0">
          SYSTEM VERSION 1.0.0
        </div>
      )}
    </aside>
  );
}
