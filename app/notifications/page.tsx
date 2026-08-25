'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  Clock,
  Video,
  AlertTriangle,
  Calendar,
  Sparkles,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { NotificationItem, Application } from '@/types';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getApplications
} from '@/lib/storage';
import { useApp } from '@/context/AppContext';

export default function NotificationsPage() {
  const { refreshNotifications } = useApp();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const list = await getNotifications();
    setNotifications(list);
    const apps = await getApplications();
    setApplications(apps);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await markNotificationAsRead(id);
    await loadData();
    await refreshNotifications();
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead();
    await loadData();
    await refreshNotifications();
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading notifications...</p>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              Notifications Center
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pink-500 text-white animate-pulse">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Stay updated on upcoming interviews, deadlines, and application status updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-1.5 self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-cyan-400" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <Bell className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold">No notifications yet.</p>
            <p className="text-xs text-slate-500 mt-1">All clear! No pending interview or deadline alerts.</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const app = applications.find((a) => a.id === notif.application_id);

            return (
              <div
                key={notif.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
                  !notif.read
                    ? 'bg-cyan-500/5 dark:bg-cyan-500/10 border-cyan-500/40 shadow-cyan-500/10'
                    : 'bg-white dark:bg-[#0d121d] border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      notif.type === 'interview'
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/30'
                        : notif.type === 'test'
                        ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
                        : notif.type === 'expired'
                        ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30'
                        : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                    }`}
                  >
                    {notif.type === 'interview' ? (
                      <Video className="w-4 h-4" />
                    ) : notif.type === 'expired' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {notif.title}
                      </h3>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {notif.message}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono pt-1">
                      {new Date(notif.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto pt-2 sm:pt-0">
                  {app && (
                    <Link
                      href={`/applications/${app.id}`}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-semibold text-xs hover:bg-cyan-500/20 transition-colors flex items-center gap-1"
                    >
                      <span>View Job</span> <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  )}

                  {!notif.read && (
                    <button
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
