'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Video,
  Clock,
  Building2,
  FileText,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import { Application, Interview } from '@/types';
import { getApplications, getInterviews, createInterview } from '@/lib/storage';
import { useApp } from '@/context/AppContext';

export default function CalendarPage() {
  const { openAddModal, triggerRefresh } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [applications, setApplications] = useState<Application[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected event detail popup
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [isAddInterviewOpen, setIsAddInterviewOpen] = useState(false);

  // New Interview Form
  const [selectedAppId, setSelectedAppId] = useState('');
  const [intType, setIntType] = useState<Interview['type']>('Technical Interview');
  const [intDate, setIntDate] = useState('');
  const [intInterviewer, setIntInterviewer] = useState('');
  const [intUrl, setIntUrl] = useState('');
  const [intNotes, setIntNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    const apps = await getApplications();
    setApplications(apps);
    const ints = await getInterviews();
    setInterviews(ints);
    if (apps.length > 0) setSelectedAppId(apps[0].id);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [triggerRefresh]);

  // Date Navigation Helpers
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  const todayMonth = () => {
    setCurrentDate(new Date());
  };

  // Calendar Days Calculation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Combine Interviews and Deadlines into calendar events
  const events: any[] = [];

  interviews.forEach((i) => {
    const app = applications.find((a) => a.id === i.application_id);
    const dateObj = new Date(i.scheduled_at);
    const dateStr = dateObj.toISOString().split('T')[0];

    events.push({
      id: `int-${i.id}`,
      type: 'interview',
      title: `${i.type} - ${app ? app.company : 'Interview'}`,
      dateStr,
      rawDate: dateObj,
      details: i,
      application: app
    });
  });

  applications.forEach((a) => {
    if (a.deadline) {
      events.push({
        id: `dead-${a.id}`,
        type: 'deadline',
        title: `Deadline: ${a.position} (${a.company})`,
        dateStr: a.deadline,
        rawDate: new Date(a.deadline),
        details: a,
        application: a
      });
    }
  });

  const handleCreateInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId || !intDate) return;

    await createInterview({
      application_id: selectedAppId,
      type: intType,
      scheduled_at: new Date(intDate).toISOString(),
      duration: 60,
      interviewer: intInterviewer.trim() || null,
      meeting_url: intUrl.trim() || null,
      location: intUrl.trim() ? 'Online Meeting' : 'Office',
      notes: intNotes.trim() || null,
      result: 'Pending'
    });

    setIsAddInterviewOpen(false);
    setIntDate('');
    setIntInterviewer('');
    setIntUrl('');
    setIntNotes('');
    await loadData();
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading recruitment calendar...</p>
      </div>
    );
  }

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Recruitment Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track interview schedules, application deadlines, and technical tests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddInterviewOpen(true)}
            className="py-2.5 px-4 rounded-xl font-semibold text-xs text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-500/20 flex items-center gap-1.5"
          >
            <Video className="w-4 h-4" /> + Add Interview
          </button>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="flex items-center justify-between bg-white dark:bg-[#0d121d] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {monthNames[month]} {year}
          </h2>
          <button
            onClick={todayMonth}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Calendar Board */}
      <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm overflow-hidden cyber-card">
        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 py-2 border-b border-slate-100 dark:border-slate-800">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Calendar Grid Cells */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2">
          {/* Empty prefix slots */}
          {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
            <div
              key={`empty-${idx}`}
              className="h-24 sm:h-28 rounded-xl bg-slate-50/40 dark:bg-slate-900/20"
            />
          ))}

          {/* Days of Month */}
          {Array.from({ length: daysInMonth }).map((_, dayIdx) => {
            const dayNum = dayIdx + 1;
            const formattedDay = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
            const formattedMonth = month + 1 < 10 ? `0${month + 1}` : `${month + 1}`;
            const dateStr = `${year}-${formattedMonth}-${formattedDay}`;

            const dayEvents = events.filter((e) => e.dateStr === dateStr);

            const isToday =
              new Date().toDateString() === new Date(year, month, dayNum).toDateString();

            return (
              <div
                key={dayNum}
                className={`h-24 sm:h-28 rounded-xl p-1.5 border flex flex-col justify-between overflow-hidden transition-colors ${
                  isToday
                    ? 'border-cyan-500 bg-cyan-500/5 shadow-sm shadow-cyan-500/10'
                    : 'border-slate-100 dark:border-slate-800/70 bg-white dark:bg-[#07090e]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      isToday
                        ? 'w-6 h-6 rounded-full bg-cyan-500 text-white flex items-center justify-center'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {dayEvents.length > 0 && (
                    <span className="text-[10px] font-bold text-slate-400">
                      {dayEvents.length}
                    </span>
                  )}
                </div>

                {/* Event Tags List */}
                <div className="space-y-1 overflow-y-auto scrollbar-none flex-1 mt-1">
                  {dayEvents.map((evt) => (
                    <button
                      key={evt.id}
                      onClick={() => setSelectedEvent(evt)}
                      className={`w-full text-left p-1 rounded text-[10px] font-bold truncate transition-transform active:scale-95 ${
                        evt.type === 'interview'
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {evt.title}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Event Details Popup */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                    selectedEvent.type === 'interview'
                      ? 'bg-purple-500/20 text-purple-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {selectedEvent.type}
                </span>
                <h3 className="font-bold text-base mt-1.5">{selectedEvent.title}</h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300">
              <p className="font-mono">Date: {selectedEvent.dateStr}</p>
              {selectedEvent.application && (
                <p>Company: {selectedEvent.application.company}</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {selectedEvent.application && (
                <Link
                  href={`/applications/${selectedEvent.application.id}`}
                  className="px-4 py-2 text-xs font-semibold bg-cyan-500 text-white rounded-xl shadow-md"
                >
                  View Application Details
                </Link>
              )}
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-800 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Interview Modal */}
      {isAddInterviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-base text-purple-400">Schedule New Interview</h3>
            <form onSubmit={handleCreateInterview} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Application *</label>
                <select
                  value={selectedAppId}
                  onChange={(e) => setSelectedAppId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                >
                  {applications.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.position} - {app.company}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Interview Type</label>
                <select
                  value={intType}
                  onChange={(e) => setIntType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                >
                  <option value="HR Interview">HR Interview</option>
                  <option value="Technical Interview">Technical Interview</option>
                  <option value="User Interview">User Interview</option>
                  <option value="Manager Interview">Manager Interview</option>
                  <option value="Final Interview">Final Interview</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={intDate}
                  onChange={(e) => setIntDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Interviewer</label>
                <input
                  type="text"
                  placeholder="e.g. Lead Engineer"
                  value={intInterviewer}
                  onChange={(e) => setIntInterviewer(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Meeting Link / Location</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={intUrl}
                  onChange={(e) => setIntUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddInterviewOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-purple-600 text-white rounded-xl shadow-md"
                >
                  Save Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
