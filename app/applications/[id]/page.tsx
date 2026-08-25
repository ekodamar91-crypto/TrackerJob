'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  ExternalLink,
  Edit,
  Trash2,
  Plus,
  Clock,
  Video,
  FileText,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
  Sparkles
} from 'lucide-react';
import {
  Application,
  ApplicationEvent,
  Interview,
  ApplicationDocument,
  ApplicationStatus
} from '@/types';
import {
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
  getApplicationEvents,
  createApplicationEvent,
  getInterviews,
  createInterview,
  getDocuments,
  uploadDocument,
  deleteDocument
} from '@/lib/storage';
import { useApp } from '@/context/AppContext';
import { AddEditApplicationModal } from '@/components/applications/AddEditApplicationModal';
import { DocumentViewerModal } from '@/components/documents/DocumentViewerModal';

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Wishlist: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  Applied: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  Screening: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-cyan-500/10 shadow-sm',
  Interview: 'bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-purple-500/10 shadow-sm',
  'Technical Test': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
  'HR Interview': 'bg-violet-500/10 text-violet-400 border-violet-500/30',
  Offer: 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/10 shadow-sm',
  Accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10 shadow-sm',
  Rejected: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  Withdrawn: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
  Expired: 'bg-orange-500/10 text-orange-400 border-orange-500/30'
};

const ALL_STATUSES: ApplicationStatus[] = [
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

export default function ApplicationDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const applicationId = resolvedParams.id;
  const router = useRouter();
  const { reloadAllData } = useApp();

  const [application, setApplication] = useState<Application | null>(null);
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'timeline' | 'interviews' | 'documents' | 'notes'
  >('overview');

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedDocForViewer, setSelectedDocForViewer] = useState<ApplicationDocument | null>(null);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [isAddInterviewOpen, setIsAddInterviewOpen] = useState(false);
  const [isUploadDocOpen, setIsUploadDocOpen] = useState(false);

  // Form states for adding items
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventType, setNewEventType] = useState<ApplicationEvent['event_type']>('general');

  const [newIntType, setNewIntType] = useState<Interview['type']>('Technical Interview');
  const [newIntDate, setNewIntDate] = useState('');
  const [newIntInterviewer, setNewIntInterviewer] = useState('');
  const [newIntUrl, setNewIntUrl] = useState('');
  const [newIntNotes, setNewIntNotes] = useState('');

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<ApplicationDocument['type']>('CV');

  const loadData = async () => {
    setLoading(true);
    const app = await getApplicationById(applicationId);
    if (app) {
      setApplication(app);
      const evts = await getApplicationEvents(applicationId);
      setEvents(evts);
      const ints = await getInterviews(applicationId);
      setInterviews(ints);
      const docs = await getDocuments(applicationId);
      setDocuments(docs);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [applicationId]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading application details...</p>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold">Application Not Found</h2>
        <p className="text-sm text-slate-500">The requested job application could not be found.</p>
        <Link
          href="/applications"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-500/20"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Applications
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    const updated = await updateApplicationStatus(application.id, newStatus);
    if (updated) {
      setApplication(updated);
      await loadData();
      reloadAllData();
    }
  };

  const handleDelete = async () => {
    if (
      confirm(`Are you sure you want to delete application for "${application.position}" at "${application.company}"?`)
    ) {
      await deleteApplication(application.id);
      reloadAllData();
      router.push('/applications');
    }
  };

  const handleAddEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    await createApplicationEvent({
      application_id: application.id,
      title: newEventTitle.trim(),
      description: newEventDesc.trim() || null,
      event_type: newEventType,
      event_date: new Date().toISOString()
    });
    setNewEventTitle('');
    setNewEventDesc('');
    setIsAddEventOpen(false);
    await loadData();
  };

  const handleAddInterviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIntDate) return;
    await createInterview({
      application_id: application.id,
      type: newIntType,
      scheduled_at: new Date(newIntDate).toISOString(),
      duration: 60,
      interviewer: newIntInterviewer.trim() || null,
      meeting_url: newIntUrl.trim() || null,
      location: newIntUrl.trim() ? 'Online Meeting' : 'Office',
      notes: newIntNotes.trim() || null,
      result: 'Pending'
    });
    setNewIntDate('');
    setNewIntInterviewer('');
    setNewIntUrl('');
    setNewIntNotes('');
    setIsAddInterviewOpen(false);
    await loadData();
  };

  const handleFileUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    await uploadDocument(uploadFile, application.id, uploadType);
    setUploadFile(null);
    setIsUploadDocOpen(false);
    await loadData();
  };

  const handleDeleteDoc = async (docId: string) => {
    if (confirm('Delete this document?')) {
      await deleteDocument(docId);
      await loadData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <Link
          href="/applications"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Applications List
        </Link>
      </div>

      {/* Hero Application Header */}
      <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm cyber-card relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
                {application.position}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  STATUS_COLORS[application.status]
                }`}
              >
                ● {application.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400 font-medium">
              <div className="flex items-center gap-1.5 text-cyan-500 dark:text-cyan-400 font-semibold">
                <Building2 className="w-4 h-4" />
                <span>{application.company}</span>
              </div>
              {application.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{application.location}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <span>
                  {application.work_type} • {application.employment_type}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Applied: {application.application_date}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions & Status Select */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                Change Status
              </label>
              <select
                value={application.status}
                onChange={(e) => handleStatusChange(e.target.value as ApplicationStatus)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#07090e] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-4 md:pt-0">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
              >
                <Edit className="w-4 h-4 text-cyan-500" />
                <span>Edit</span>
              </button>

              <button
                onClick={handleDelete}
                className="px-3 py-2 rounded-xl border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 transition-colors text-xs font-semibold flex items-center gap-1.5"
                title="Delete Application"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-none">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'timeline', label: `Timeline (${events.length})` },
          { id: 'interviews', label: `Interviews (${interviews.length})` },
          { id: 'documents', label: `Documents (${documents.length})` },
          { id: 'notes', label: 'Notes' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-3 px-5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-cyan-500 text-cyan-500 dark:text-cyan-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-cyan-500" /> Job Details
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Source</span>
                    <span className="font-semibold">{application.source}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Deadline</span>
                    <span className="font-semibold">
                      {application.deadline ? application.deadline : 'No deadline'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block mb-0.5">Salary Range</span>
                    <span className="font-semibold text-emerald-500">
                      {application.salary_min || application.salary_max
                        ? `${application.salary_currency} ${application.salary_min ? application.salary_min.toLocaleString() : '0'} - ${application.salary_max ? application.salary_max.toLocaleString() : 'N/A'}`
                        : 'Not specified'}
                    </span>
                  </div>
                </div>

                {application.job_url && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <a
                      href={application.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-500 hover:text-cyan-400 hover:underline"
                    >
                      <span>Open Original Job Post</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Recruiter Information */}
              <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-pink-500" /> Recruiter & Contact
                </h3>

                {application.recruiter_name || application.recruiter_contact ? (
                  <div className="space-y-2 text-xs">
                    {application.recruiter_name && (
                      <p className="font-semibold text-sm">{application.recruiter_name}</p>
                    )}
                    {application.recruiter_contact && (
                      <p className="text-slate-500 dark:text-slate-400 font-mono">
                        {application.recruiter_contact}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No recruiter contact info saved yet.</p>
                )}
              </div>
            </div>

            {/* Quick Summary Side Panel */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Quick Actions
                </h3>
                <div className="space-y-2.5">
                  <button
                    onClick={() => setIsAddInterviewOpen(true)}
                    className="w-full py-2.5 px-3 rounded-xl border border-purple-500/30 bg-purple-500/10 text-purple-400 font-semibold text-xs hover:bg-purple-500/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" /> Schedule Interview
                  </button>
                  <button
                    onClick={() => setIsUploadDocOpen(true)}
                    className="w-full py-2.5 px-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-semibold text-xs hover:bg-cyan-500/20 transition-colors flex items-center justify-center gap-2"
                  >
                    <FileText className="w-4 h-4" /> Upload Document
                  </button>
                  <button
                    onClick={() => setIsAddEventOpen(true)}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Event to Timeline
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Recruitment History & Log</h3>
              <button
                onClick={() => setIsAddEventOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-cyan-500 text-white font-semibold text-xs shadow-md shadow-cyan-500/20 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Event Log
              </button>
            </div>

            <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 pl-6 space-y-6">
              {events.map((evt) => (
                <div key={evt.id} className="relative group">
                  <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-cyan-500 ring-4 ring-white dark:ring-[#07090e]" />
                  <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {evt.title}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(evt.event_date).toLocaleString()}
                      </span>
                    </div>
                    {evt.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {evt.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INTERVIEWS TAB */}
        {activeTab === 'interviews' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Interviews</h3>
              <button
                onClick={() => setIsAddInterviewOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-purple-500 text-white font-semibold text-xs shadow-md shadow-purple-500/20 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Schedule Interview
              </button>
            </div>

            {interviews.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <Video className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No interviews scheduled yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {interviews.map((int) => (
                  <div
                    key={int.id}
                    className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm cyber-card"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-purple-400">{int.type}</span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {int.result || 'Pending'}
                      </span>
                    </div>

                    <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {new Date(int.scheduled_at).toLocaleString()} ({int.duration} mins)
                        </span>
                      </div>
                      {int.interviewer && (
                        <div className="flex items-center gap-2">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>Interviewer: {int.interviewer}</span>
                        </div>
                      )}
                      {int.meeting_url && (
                        <div className="flex items-center gap-2 pt-1">
                          <Video className="w-3.5 h-3.5 text-cyan-400" />
                          <a
                            href={int.meeting_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-400 hover:underline font-mono text-[11px]"
                          >
                            Join Meeting Link
                          </a>
                        </div>
                      )}
                    </div>

                    {int.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl">
                        {int.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Uploaded Documents</h3>
              <button
                onClick={() => setIsUploadDocOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-cyan-500 text-white font-semibold text-xs shadow-md shadow-cyan-500/20 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Upload Document
              </button>
            </div>

            {documents.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500">No documents uploaded for this application.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between shadow-sm cyber-card"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          {doc.type}
                        </span>
                        <button
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h4 className="font-semibold text-xs truncate" title={doc.name}>
                        {doc.name}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {(doc.file_size / 1024).toFixed(1)} KB • {new Date(doc.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <button
                        onClick={() => setSelectedDocForViewer(doc)}
                        className="text-xs font-semibold text-cyan-500 hover:text-cyan-400 flex items-center gap-1"
                      >
                        Preview In-App
                      </button>
                      <a
                        href={doc.file_url}
                        download={doc.name}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* NOTES TAB */}
        {activeTab === 'notes' && (
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold">Application Notes</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
              {application.notes || 'No custom notes provided for this application yet.'}
            </p>
          </div>
        )}
      </div>

      {/* MODALS */}
      {isEditModalOpen && (
        <AddEditApplicationModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={() => {
            loadData();
            reloadAllData();
          }}
          applicationToEdit={application}
        />
      )}

      {selectedDocForViewer && (
        <DocumentViewerModal
          document={selectedDocForViewer}
          onClose={() => setSelectedDocForViewer(null)}
        />
      )}

      {/* Add Timeline Event Modal Popup */}
      {isAddEventOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-base">Add Event to Timeline</h3>
            <form onSubmit={handleAddEventSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Received recruiter email"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Details / Notes</label>
                <textarea
                  rows={3}
                  placeholder="Details..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddEventOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-cyan-500 text-white rounded-xl"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal Popup */}
      {isAddInterviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-base text-purple-400">Schedule Interview</h3>
            <form onSubmit={handleAddInterviewSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Interview Type</label>
                <select
                  value={newIntType}
                  onChange={(e) => setNewIntType(e.target.value as any)}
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
                  value={newIntDate}
                  onChange={(e) => setNewIntDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Interviewer Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe (Tech Lead)"
                  value={newIntInterviewer}
                  onChange={(e) => setNewIntInterviewer(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Meeting URL</label>
                <input
                  type="url"
                  placeholder="https://meet.google.com/..."
                  value={newIntUrl}
                  onChange={(e) => setNewIntUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Notes / Preparation</label>
                <textarea
                  rows={2}
                  placeholder="Questions to review..."
                  value={newIntNotes}
                  onChange={(e) => setNewIntNotes(e.target.value)}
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
                  className="px-4 py-2 text-xs font-semibold bg-purple-500 text-white rounded-xl shadow-md shadow-purple-500/20"
                >
                  Save Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Document Modal Popup */}
      {isUploadDocOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-base text-cyan-400">Upload Document</h3>
            <form onSubmit={handleFileUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Document Category</label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs"
                >
                  <option value="CV">CV / Resume</option>
                  <option value="Cover Letter">Cover Letter</option>
                  <option value="Job Description">Job Description</option>
                  <option value="Portfolio">Portfolio</option>
                  <option value="Certificate">Certificate</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Select File (PDF, Image, Doc) *</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadDocOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-cyan-500 text-white rounded-xl shadow-md shadow-cyan-500/20"
                >
                  Upload File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
