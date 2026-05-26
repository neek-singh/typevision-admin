'use client';

import React, { useState } from 'react';
import { Search, Ban, CheckCircle2, Trash2, Eye, ShieldAlert } from 'lucide-react';
import { PlatformUser, useDashboardStore } from '@/store/dashboard-store';
import Link from 'next/link';

interface UsersTableProps {
  users: PlatformUser[];
}

export default function UsersTable({ users }: UsersTableProps) {
  const { blockUser, deleteUser } = useDashboardStore();
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'student' | 'blocked'>('all');
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  const handleBlock = async (userId: string, isBlocked: boolean) => {
    setActionUserId(userId);
    await blockUser(userId, isBlocked);
    setActionUserId(null);
  };

  const handleDelete = async (userId: string) => {
    if (confirm('Are you sure you want to permanently delete this user and all their records? This action is irreversible.')) {
      setActionUserId(userId);
      await deleteUser(userId);
      setActionUserId(null);
    }
  };

  // Filter users based on search query and role filter
  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.display_name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());

    const matchesRole = 
      filterRole === 'all' || 
      (filterRole === 'blocked' && user.role === 'blocked') ||
      (filterRole === 'admin' && user.role === 'admin') ||
      (filterRole === 'student' && user.role === 'student');

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by display name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as any)}
            className="w-full sm:w-48 px-3 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="admin">Administrators</option>
            <option value="blocked">Blocked Accounts</option>
          </select>
        </div>
      </div>

      {/* Roster Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 glow-cyan">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left text-sm text-slate-300">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">User Profile</th>
                <th className="py-4 px-6">Email Address</th>
                <th className="py-4 px-6">Role / Status</th>
                <th className="py-4 px-6">Subscription</th>
                <th className="py-4 px-6">Created On</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 font-semibold">
                    No users match search or filter query.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-4 px-6 font-bold text-white">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 flex items-center justify-center border border-cyan-500/30 text-cyan-300 font-bold uppercase tracking-wide text-xs">
                          {user.display_name?.slice(0, 2) || 'ST'}
                        </div>
                        <div>
                          <span className="block text-sm">{user.display_name || 'Student Name'}</span>
                          <span className="text-[10px] text-slate-500 font-semibold block">{user.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-400">{user.email}</td>
                    <td className="py-4 px-6">
                      {user.role === 'admin' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          <ShieldAlert className="h-3 w-3" /> Admin
                        </span>
                      ) : user.role === 'blocked' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <Ban className="h-3 w-3" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="h-3 w-3" /> Student
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      {(() => {
                        const plan = (user.subscription_plan || 'Free Practice').toLowerCase();
                        if (plan === 'elite typist') {
                          return (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              Elite
                            </span>
                          );
                        } else if (plan === 'daily explorer') {
                          return (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                              Explorer
                            </span>
                          );
                        } else {
                          return (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-500/10 text-slate-400 border border-slate-500/20">
                              Free
                            </span>
                          );
                        }
                      })()}
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {new Date(user.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/users/${user.id}`}
                          className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-cyan-400 transition"
                          title="View Profile Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>

                        {user.role !== 'admin' && (
                          <>
                            {user.role === 'blocked' ? (
                              <button
                                onClick={() => handleBlock(user.id, false)}
                                disabled={actionUserId === user.id}
                                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-emerald-400 transition disabled:opacity-50"
                                title="Unblock User"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleBlock(user.id, true)}
                                disabled={actionUserId === user.id}
                                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-rose-400 transition disabled:opacity-50"
                                title="Block User"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}

                            <button
                              onClick={() => handleDelete(user.id)}
                              disabled={actionUserId === user.id}
                              className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-rose-500 transition disabled:opacity-50"
                              title="Delete Account"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
