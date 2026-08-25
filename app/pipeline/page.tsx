'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import {
  Kanban as KanbanIcon,
  Plus,
  Building2,
  MapPin,
  Calendar,
  ExternalLink,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { Application, ApplicationStatus } from '@/types';
import { getApplications, updateApplicationStatus } from '@/lib/storage';
import { useApp } from '@/context/AppContext';

const COLUMNS: { status: ApplicationStatus; label: string; color: string; border: string }[] = [
  { status: 'Wishlist', label: 'Wishlist', color: 'text-slate-400', border: 'border-slate-700' },
  { status: 'Applied', label: 'Applied', color: 'text-blue-400', border: 'border-blue-500/30' },
  { status: 'Screening', label: 'Screening', color: 'text-cyan-400', border: 'border-cyan-500/30' },
  { status: 'Interview', label: 'Interview', color: 'text-purple-400', border: 'border-purple-500/30' },
  { status: 'Technical Test', label: 'Technical Test', color: 'text-indigo-400', border: 'border-indigo-500/30' },
  { status: 'HR Interview', label: 'HR Interview', color: 'text-violet-400', border: 'border-violet-500/30' },
  { status: 'Offer', label: 'Offer', color: 'text-amber-400', border: 'border-amber-500/30' },
  { status: 'Accepted', label: 'Accepted', color: 'text-emerald-400', border: 'border-emerald-500/30' },
  { status: 'Rejected', label: 'Rejected', color: 'text-rose-400', border: 'border-rose-500/30' },
  { status: 'Withdrawn', label: 'Withdrawn', color: 'text-slate-500', border: 'border-slate-800' },
  { status: 'Expired', label: 'Expired', color: 'text-orange-400', border: 'border-orange-500/30' }
];

export default function PipelinePage() {
  const { openAddModal, reloadAllData, triggerRefresh } = useApp();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadApps = async () => {
    setLoading(true);
    const data = await getApplications();
    setApplications(data);
    setLoading(false);
  };

  useEffect(() => {
    loadApps();
  }, [triggerRefresh]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as ApplicationStatus;
    const appToMove = applications.find((a) => a.id === draggableId);

    if (!appToMove) return;

    // Optimistic Update
    const updatedApps = applications.map((a) =>
      a.id === draggableId ? { ...a, status: newStatus } : a
    );
    setApplications(updatedApps);

    // Database / Storage persistence
    await updateApplicationStatus(draggableId, newStatus);
    showToast(`Moved "${appToMove.company}" to ${newStatus}`);
    reloadAllData();
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading pipeline board...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white border border-cyan-500/50 shadow-xl shadow-cyan-500/20 text-xs font-semibold flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              Kanban Pipeline
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              Drag & Drop
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Drag cards between status columns to automatically update application timelines.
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

      {/* Kanban Board Container */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-6 pt-2 scrollbar-thin scrollbar-thumb-slate-700 min-h-[70vh]">
          {COLUMNS.map((col) => {
            const colApps = applications.filter((a) => a.status === col.status);

            return (
              <div
                key={col.status}
                className="w-72 flex-shrink-0 bg-white/50 dark:bg-[#0d121d]/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex flex-col max-h-[78vh] overflow-hidden shadow-sm"
              >
                {/* Column Header */}
                <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-100/60 dark:bg-slate-900/60">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold text-xs uppercase tracking-wider ${col.color}`}>
                      {col.label}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {colApps.length}
                    </span>
                  </div>

                  <button
                    onClick={openAddModal}
                    className="p-1 text-slate-400 hover:text-cyan-400 rounded transition-colors"
                    title="Add to column"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Column Body Droppable */}
                <Droppable droppableId={col.status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 p-2.5 space-y-3 overflow-y-auto transition-colors ${
                        snapshot.isDraggingOver
                          ? 'bg-cyan-500/5 dark:bg-cyan-500/10 border-2 border-dashed border-cyan-500/30'
                          : ''
                      }`}
                    >
                      {colApps.map((app, index) => (
                        <Draggable key={app.id} draggableId={app.id} index={index}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              className={`bg-white dark:bg-[#0a0e17] border rounded-xl p-3.5 space-y-2.5 transition-all shadow-sm ${
                                dragSnapshot.isDragging
                                  ? 'border-cyan-400 shadow-xl shadow-cyan-500/20 scale-105 z-50'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-cyan-500/40'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  href={`/applications/${app.id}`}
                                  className="font-bold text-xs text-slate-900 dark:text-slate-100 hover:text-cyan-400 transition-colors line-clamp-1"
                                >
                                  {app.company}
                                </Link>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-mono">
                                  {app.work_type}
                                </span>
                              </div>

                              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-1">
                                {app.position}
                              </p>

                              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-500">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-slate-400" />
                                  <span>{app.application_date}</span>
                                </div>
                                <span className="font-semibold text-cyan-500 hover:underline">
                                  View Details &rarr;
                                </span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
