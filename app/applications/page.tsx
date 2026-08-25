'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Search,
  Filter,
  Plus,
  ExternalLink,
  Edit,
  Trash2,
  Calendar,
  Building2,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { Application, ApplicationStatus } from '@/types';
import { getApplications, deleteApplication } from '@/lib/storage';
import { useApp } from '@/context/AppContext';
import { AddEditApplicationModal } from '@/components/applications/AddEditApplicationModal';

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Wishlist',
  'Applied',
  'Screening',
  'Interview',
  'Technical Test',
  'HR Interview',
  'Offer',
  'Accepted',
  'Rejected',
  'Withdrawn',
  'Expired'
];

export default function ApplicationsPage() {
  const { openAddModal, reloadAllData, triggerRefresh } = useApp();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Edit Modal state
  const [editingApp, setEditingApp] = useState<Application | null>(null);

  const loadData = async () => {
    setLoading(true);
    const data = await getApplications();
    setApplications(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [triggerRefresh]);

  const handleDelete = async (id: string, position: string, company: string) => {
    if (confirm(`Delete application for "${position}" at "${company}"?`)) {
      await deleteApplication(id);
      await loadData();
      reloadAllData();
    }
  };

  // Filter logic
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      selectedStatus === 'ALL' || app.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Applications List
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage and search through your complete job application records.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="py-2.5 px-5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Application</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white dark:bg-[#0d121d] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company, position, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#07090e] text-xs font-medium focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 hidden sm:block" />
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full sm:w-48 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#07090e] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="ALL">All Statuses ({applications.length})</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st} ({applications.filter((a) => a.status === st).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Desktop Data Table */}
      <div className="hidden md:block bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm cyber-card">
        {filteredApps.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold">No applications match your filter.</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search query or status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="py-3.5 px-4 font-semibold">Company</th>
                  <th className="py-3.5 px-4 font-semibold">Position</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Location / Type</th>
                  <th className="py-3.5 px-4 font-semibold">Applied Date</th>
                  <th className="py-3.5 px-4 font-semibold">Deadline</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {filteredApps.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      <Link href={`/applications/${app.id}`} className="hover:text-cyan-400">
                        {app.company}
                      </Link>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">
                      <Link href={`/applications/${app.id}`} className="hover:text-cyan-400">
                        {app.position}
                      </Link>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-800">
                        {app.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-500">
                      {app.work_type} • {app.location || 'N/A'}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {app.application_date}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {app.deadline ? app.deadline : '-'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/applications/${app.id}`}
                          className="p-1.5 text-slate-400 hover:text-cyan-400 rounded transition-colors"
                          title="View Detail"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setEditingApp(app)}
                          className="p-1.5 text-slate-400 hover:text-cyan-400 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(app.id, app.position, app.company)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filteredApps.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="text-xs text-slate-500">No applications match filter.</p>
          </div>
        ) : (
          filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm cyber-card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    href={`/applications/${app.id}`}
                    className="font-bold text-sm text-slate-900 dark:text-slate-100 hover:text-cyan-400"
                  >
                    {app.position}
                  </Link>
                  <p className="text-xs text-cyan-500 font-semibold">{app.company}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-400">
                  {app.status}
                </span>
              </div>

              <div className="text-xs text-slate-500 space-y-1">
                <p>
                  {app.work_type} • {app.location || 'Location N/A'}
                </p>
                <p className="font-mono text-[11px]">Applied: {app.application_date}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Link
                  href={`/applications/${app.id}`}
                  className="text-xs font-semibold text-cyan-500 hover:underline"
                >
                  View Details &rarr;
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingApp(app)}
                    className="p-1 text-slate-400 hover:text-cyan-400"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(app.id, app.position, app.company)}
                    className="p-1 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Application Modal */}
      {editingApp && (
        <AddEditApplicationModal
          isOpen={Boolean(editingApp)}
          onClose={() => setEditingApp(null)}
          onSuccess={() => {
            loadData();
            reloadAllData();
          }}
          applicationToEdit={editingApp}
        />
      )}
    </div>
  );
}
