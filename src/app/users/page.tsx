'use client';

import React, { useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const UsersTable = dynamic(() => import('@/components/users/users-table'), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl animate-pulse" />
      <Skeleton className="h-[400px] w-full rounded-2xl animate-pulse" />
    </div>
  )
});

export default function UsersAdminPage() {
  const { users, loadingUsers, fetchUsers } = useDashboardStore();

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div className="space-y-8 select-none text-left">
      {/* Header Info Block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">User Roster</h1>
          <p className="text-xs text-slate-400 font-semibold">Monitor typing statistics, manage role privileges, and block/remove active student registrations.</p>
        </div>
      </div>

      {loadingUsers ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-2xl" />
        </div>
      ) : (
        <UsersTable users={users} />
      )}
    </div>
  );
}
