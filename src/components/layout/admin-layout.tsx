'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import Sidebar from '@/components/layout/sidebar';
import AdminHeader from '@/components/layout/admin-header';
import MobileSidebar from '@/components/layout/mobile-sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { initialize, user, initialized, loading } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Client side guard
  useEffect(() => {
    if (initialized && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, initialized, router, pathname]);

  // Auto-close mobile sidebar on route switches
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (loading || !initialized) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4 bg-slate-950 min-h-screen">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent shadow-[0_0_15px_rgba(34,211,238,0.2)]"></div>
        <p className="text-xs text-slate-400 font-semibold tracking-wider animate-pulse">Establishing Secure Session...</p>
      </div>
    );
  }

  // Double check user session
  if (!user && pathname !== '/login') {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-50 relative overflow-hidden select-none">
      {/* Decorative Glow Circles */}
      <div className="absolute top-1/4 left-1/4 -z-10 h-[300px] w-[500px] rounded-full bg-cyan-500/5 blur-[120px]"></div>
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-[300px] w-[500px] rounded-full bg-indigo-600/5 blur-[120px]"></div>

      {/* Collapsible Sidebar */}
      <Sidebar />

      {/* Mobile Drawer Overlay */}
      <MobileSidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Core Frame Layout */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader onMenuTrigger={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-950/20 backdrop-blur-sm p-4 sm:p-6 lg:p-8 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}
