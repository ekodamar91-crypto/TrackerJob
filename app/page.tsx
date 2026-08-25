'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Award,
  XCircle,
  AlertCircle,
  TrendingUp,
  Calendar,
  Plus,
  ArrowUpRight,
  Sparkles,
  Search,
  ChevronRight,
  Zap,
  Check
} from 'lucide-react';
import { Application, Interview, ApplicationStatus } from '@/types';
import { getApplications, getInterviews } from '@/lib/storage';
import { useApp } from '@/context/AppContext';

export default function DashboardPage() {
  const { openAddModal, triggerRefresh } = useApp();
  const [applications, setApplications] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const apps = await getApplications();
      setApplications(apps);
      const ints = await getInterviews();
      setInterviews(ints);
      setLoading(false);
    }
    loadData();
  }, [triggerRefresh]);

  // Statistics Calculation
  const totalApps = applications.length;

  const activeApps = applications.filter((a) =>
    ['Wishlist', 'Applied', 'Screening', 'Interview', 'Technical Test', 'HR Interview', 'Offer'].includes(
      a.status
    )
  ).length;

  const interviewCount = applications.filter((a) =>
    ['Interview', 'HR Interview', 'Technical Test'].includes(a.status)
  ).length;

  const offerCount = applications.filter((a) => a.status === 'Offer').length;
  const acceptedCount = applications.filter((a) => a.status === 'Accepted').length;
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;
  const expiredCount = applications.filter((a) => a.status === 'Expired').length;

  // Key Metrics
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const appsThisWeek = applications.filter(
    (a) => new Date(a.application_date) >= oneWeekAgo
  ).length;
  const appsThisMonth = applications.filter(
    (a) => new Date(a.application_date) >= oneMonthAgo
  ).length;

  const responseCount = applications.filter(
    (a) => !['Wishlist', 'Applied'].includes(a.status)
  ).length;

  const responseRate = totalApps > 0 ? Math.round((responseCount / totalApps) * 100) : 0;
  const interviewRate = totalApps > 0 ? Math.round((interviewCount / totalApps) * 100) : 0;

  // Application Sources Distribution
  const sourcesMap: Record<string, number> = {};
  applications.forEach((a) => {
    sourcesMap[a.source] = (sourcesMap[a.source] || 0) + 1;
  });

  // Recent 5 Applications
  const recentApps = [...applications]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  // Upcoming Events (Interviews & Deadlines)
  const upcomingInterviews = interviews
    .filter((i) => new Date(i.scheduled_at) >= new Date())
    .slice(0, 3);

  const upcomingDeadlines = applications
    .filter((a) => a.deadline && new Date(a.deadline) >= new Date())
    .slice(0, 3);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading your search dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              Job Search Overview
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 uppercase tracking-widest">
              Personal Edition
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track applications, interviews, and offers with high efficiency.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="py-2.5 px-5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Application</span>
        </button>
      </div>

      {/* Primary Statistic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        {[
          {
            label: 'Total',
            val: totalApps,
            color: 'text-slate-900 dark:text-slate-100',
            bg: 'bg-white dark:bg-[#0d121d]',
            border: 'border-slate-200 dark:border-slate-800'
          },
          {
            label: 'Active',
            val: activeApps,
            color: 'text-cyan-600 dark:text-cyan-400',
            bg: 'bg-cyan-500/10 dark:bg-cyan-500/15',
            border: 'border-cyan-500/30'
          },
          {
            label: 'Interviews',
            val: interviewCount,
            color: 'text-purple-600 dark:text-purple-400',
            bg: 'bg-purple-500/10 dark:bg-purple-500/15',
            border: 'border-purple-500/30'
          },
          {
            label: 'Offers',
            val: offerCount,
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-500/10 dark:bg-amber-500/15',
            border: 'border-amber-500/30'
          },
          {
            label: 'Accepted',
            val: acceptedCount,
            color: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
            border: 'border-emerald-500/30'
          },
          {
            label: 'Rejected',
            val: rejectedCount,
            color: 'text-rose-600 dark:text-rose-400',
            bg: 'bg-rose-500/10 dark:bg-rose-500/15',
            border: 'border-rose-500/30'
          },
          {
            label: 'Expired',
            val: expiredCount,
            color: 'text-orange-600 dark:text-orange-400',
            bg: 'bg-orange-500/10 dark:bg-orange-500/15',
            border: 'border-orange-500/30'
          }
        ].map((stat, i) => (
          <div
            key={i}
            className={`cyber-card rounded-2xl p-4 border ${stat.border} ${stat.bg} flex flex-col justify-between space-y-2`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {stat.label}
            </span>
            <span className={`text-2xl sm:text-3xl font-extrabold ${stat.color}`}>
              {stat.val}
            </span>
          </div>
        ))}
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm cyber-card">
        <div>
          <span className="text-xs text-slate-600 dark:text-slate-400 block mb-1">
            Applied This Week
          </span>
          <span className="text-xl font-bold text-cyan-600 dark:text-cyan-400">
            {appsThisWeek} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">jobs</span>
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-600 dark:text-slate-400 block mb-1">
            Applied This Month
          </span>
          <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
            {appsThisMonth} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">jobs</span>
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-600 dark:text-slate-400 block mb-1">
            Response Rate
          </span>
          <span className="text-xl font-bold text-purple-600 dark:text-purple-400">{responseRate}%</span>
        </div>
        <div>
          <span className="text-xs text-slate-600 dark:text-slate-400 block mb-1">
            Interview Rate
          </span>
          <span className="text-xl font-bold text-pink-600 dark:text-pink-400">{interviewRate}%</span>
        </div>
      </div>

      {/* Analytics Charts & Visual Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application Sources Breakdown */}
        <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-500" /> Application Sources
          </h3>

          <div className="space-y-3 pt-2">
            {Object.keys(sourcesMap).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No applications recorded yet.</p>
            ) : (
              Object.entries(sourcesMap).map(([src, count]) => {
                const percent = Math.round((count / totalApps) * 100);
                return (
                  <div key={src} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <span>{src}</span>
                      <span className="text-slate-500 dark:text-slate-400">{count} ({percent}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Upcoming Events Box */}
        <div className="lg:col-span-2 bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-pink-500" /> Upcoming Interviews & Deadlines
            </h3>
            <Link
              href="/calendar"
              className="text-xs font-semibold text-cyan-500 hover:underline flex items-center gap-1"
            >
              View Calendar <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {upcomingInterviews.length === 0 && upcomingDeadlines.length === 0 ? (
              <div className="col-span-2 p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <Clock className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <p className="text-xs text-slate-500">No upcoming interviews or deadlines.</p>
              </div>
            ) : (
              <>
                {upcomingInterviews.map((int) => {
                  const app = applications.find((a) => a.id === int.application_id);
                  return (
                    <div
                      key={int.id}
                      className="p-3.5 rounded-xl border border-purple-500/30 bg-purple-500/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{int.type}</span>
                        <span className="text-[10px] text-purple-600 dark:text-purple-300 font-mono">
                          {new Date(int.scheduled_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {app ? `${app.position} - ${app.company}` : 'Interview Event'}
                      </p>
                    </div>
                  );
                })}

                {upcomingDeadlines.map((app) => (
                  <div
                    key={app.id}
                    className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Application Deadline</span>
                      <span className="text-[10px] text-amber-600 dark:text-amber-300 font-mono">
                        {app.deadline}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {app.position} ({app.company})
                    </p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Applications Table / List */}
      <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Recent Applications
          </h3>
          <Link
            href="/applications"
            className="text-xs font-semibold text-cyan-500 hover:underline flex items-center gap-1"
          >
            View All Applications ({totalApps}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentApps.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No applications added yet.</p>
            <button
              onClick={openAddModal}
              className="mt-3 px-4 py-2 rounded-xl bg-cyan-500 text-white font-semibold text-xs shadow-md shadow-cyan-500/20"
            >
              + Add First Application
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 font-semibold">Company & Position</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold">Source</th>
                  <th className="py-3 px-4 font-semibold text-right">Applied Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                {recentApps.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <Link href={`/applications/${app.id}`} className="block">
                        <span className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-cyan-400 transition-colors block">
                          {app.position}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {app.company}
                        </span>
                      </Link>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                        {app.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {app.location || 'N/A'}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {app.source}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-slate-400">
                      {app.application_date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
