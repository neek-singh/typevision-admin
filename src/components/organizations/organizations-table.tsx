'use client';

import React, { useState } from 'react';
import { School, Trash2, Plus, Search, MapPin, Globe, Users, Loader2 } from 'lucide-react';
import { PlatformOrganization, useDashboardStore } from '@/store/dashboard-store';

interface OrganizationsTableProps {
  organizations: PlatformOrganization[];
}

export default function OrganizationsTable({ organizations }: OrganizationsTableProps) {
  const { createOrganization, deleteOrganization } = useDashboardStore();
  
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'school' | 'institute'>('all');
  
  // Action/Form States
  const [actionId, setActionId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [type, setType] = useState<'school' | 'institute'>('school');
  const [address, setAddress] = useState('');

  const handleDelete = async (id: string, orgName: string) => {
    if (!confirm(`Are you absolutely sure you want to permanently delete "${orgName}"? This will demote and unlink all staff and students inside this organization.`)) return;

    setActionId(id);
    const { error: err } = await deleteOrganization(id);
    setActionId(null);

    if (err) {
      alert(`Deletion failed: ${err.message || 'database error'}`);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const { error: err } = await createOrganization({
        name,
        type,
        address: address.trim() || undefined
      });

      if (err) throw err;

      setName('');
      setAddress('');
      setShowModal(false);
    } catch (err: any) {
      setError(err.message || 'Failed to register organization.');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch = org.name?.toLowerCase().includes(search.toLowerCase()) || 
                          org.address?.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === 'all' || org.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Filters and Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="px-3 py-2 text-sm bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition"
          >
            <option value="all">All Organization Types</option>
            <option value="school">Schools</option>
            <option value="institute">Coaching Institutes</option>
          </select>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition duration-200 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Provision Organization
        </button>
      </div>

      {/* Roster Grid / Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5 glow-emerald">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left text-sm text-slate-300">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Organization Details</th>
                <th className="py-4 px-6">Deployment Type</th>
                <th className="py-4 px-6">Location Address</th>
                <th className="py-4 px-6">System Identifiers</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredOrgs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 font-semibold">
                    No registered organizations match search or filter query.
                  </td>
                </tr>
              ) : (
                filteredOrgs.map((org) => (
                  <tr key={org.id} className="hover:bg-white/5 transition-colors group text-slate-300">
                    <td className="py-4 px-6 font-bold text-white">
                      <div className="flex items-center gap-3">
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center border text-xs font-black ${
                          org.type === 'school' 
                            ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' 
                            : 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                        }`}>
                          {org.type === 'school' ? <School className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                        </div>
                        <div>
                          <span className="block text-sm leading-snug">{org.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">Created: {new Date(org.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                        org.type === 'school'
                          ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                          : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      }`}>
                        {org.type}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-400 font-medium max-w-xs truncate">
                      {org.address ? (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          <span>{org.address}</span>
                        </span>
                      ) : (
                        <span className="text-slate-650 italic">Location unassigned</span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-mono text-[10px] text-slate-500">
                      ID: {org.id}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDelete(org.id, org.name)}
                        disabled={actionId === org.id}
                        className="p-2 hover:bg-white/5 rounded-lg text-slate-450 hover:text-rose-500 transition disabled:opacity-50 cursor-pointer"
                        title="Delete Organization"
                      >
                        {actionId === org.id ? (
                          <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE DIALOG OVERLAY */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl relative text-left space-y-6 animate-in slide-in-from-bottom duration-250">
            <div className="space-y-1.5">
              <h3 className="text-lg font-extrabold text-white">Register SaaS Tenant</h3>
              <p className="text-xs text-slate-400">Deploy a school grade section or coaching batch network.</p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-450 leading-relaxed">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400">Organization Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dynamic Typing Academy"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/5 bg-slate-900 px-4 py-3 text-xs font-semibold text-white focus:border-cyan-500 focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 block text-left">Tenant Category</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setType('school')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-3 text-xs font-bold transition-all cursor-pointer ${
                      type === 'school' 
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' 
                        : 'border-white/5 bg-slate-900 text-slate-400'
                    }`}
                  >
                    <School className="h-4 w-4" />
                    <span>School</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('institute')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-3 text-xs font-bold transition-all cursor-pointer ${
                      type === 'institute' 
                        ? 'border-purple-500 bg-purple-500/10 text-purple-400' 
                        : 'border-white/5 bg-slate-900 text-slate-400'
                    }`}
                  >
                    <Users className="h-4 w-4" />
                    <span>Institute</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400">Branch Address</label>
                <input
                  type="text"
                  placeholder="e.g. Kolkata, West Bengal"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-white/5 bg-slate-900 px-4 py-3 text-xs font-semibold text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-white/5 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-400 hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  {loading && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Register Tenant</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
