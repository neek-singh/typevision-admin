'use client';

import React, { useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

const OrganizationsTable = dynamic(() => import('@/components/organizations/organizations-table'), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl animate-pulse" />
      <Skeleton className="h-[400px] w-full rounded-2xl animate-pulse" />
    </div>
  )
});

export default function OrganizationsAdminPage() {
  const { organizations, loadingOrganizations, fetchOrganizations } = useDashboardStore();

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  return (
    <div className="space-y-8 select-none text-left">
      {/* Header Info Block */}
      <div className="flex flex-col gap-1 border-b border-white/5 pb-5">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Organization Deployments</h1>
        <p className="text-xs text-slate-400 font-semibold">Monitor and provision new schools and coaching institute tenant cohorts across the typing platform ecosystem.</p>
      </div>

      {loadingOrganizations ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-2xl" />
        </div>
      ) : (
        <OrganizationsTable organizations={organizations} />
      )}
    </div>
  );
}
