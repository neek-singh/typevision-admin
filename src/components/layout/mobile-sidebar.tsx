'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, Users, BookOpen, Clock, 
  BarChart3, Settings, Keyboard, X, School 
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileSidebar({ isOpen, onClose }: MobileSidebarProps) {
  const pathname = usePathname();

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 md:hidden flex select-none animate-in fade-in duration-200">
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Drawer content */}
      <aside className="relative flex flex-col w-72 max-w-[80vw] bg-slate-950 border-r border-white/10 h-full z-10 animate-in slide-in-from-left duration-250">
        {/* Header brand block */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-widest text-cyan-400" onClick={onClose}>
            <Keyboard className="h-5 w-5 animate-pulse" />
            <span className="text-sm font-extrabold">
              TYPING<span className="text-white">ADMIN</span>
            </span>
          </Link>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3.5 rounded-xl border px-3.5 py-3 text-sm font-semibold tracking-wide transition-colors",
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 border-white/5 shadow-[0_0_15px_rgba(34,211,238,0.1)] font-extrabold"
                    : "text-slate-400 border-transparent hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 text-[10px] text-slate-500 font-bold tracking-wider text-center shrink-0">
          SYSTEM VERSION 1.0.0
        </div>
      </aside>
    </div>
  );
}
