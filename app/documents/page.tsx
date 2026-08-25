'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Plus,
  Search,
  Download,
  Building2,
  Trash2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Application, ApplicationDocument } from '@/types';
import { getApplications, getDocuments, uploadDocument, deleteDocument } from '@/lib/storage';
import { useApp } from '@/context/AppContext';
import { DocumentViewerModal } from '@/components/documents/DocumentViewerModal';

export default function GlobalDocumentsPage() {
  const { triggerRefresh } = useApp();
  const [applications, setApplications] = useState<Application[]>([]);
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocForViewer, setSelectedDocForViewer] = useState<ApplicationDocument | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Upload Form
  const [selectedAppId, setSelectedAppId] = useState('');
  const [uploadType, setUploadType] = useState<ApplicationDocument['type']>('CV');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const loadData = async () => {
    setLoading(true);
    const apps = await getApplications();
    setApplications(apps);
    const docs = await getDocuments();
    setDocuments(docs);
    if (apps.length > 0) setSelectedAppId(apps[0].id);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [triggerRefresh]);

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Delete document "${name}"?`)) {
      await deleteDocument(id);
      await loadData();
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId || !uploadFile) return;

    await uploadDocument(uploadFile, selectedAppId, uploadType);
    setUploadFile(null);
    setIsUploadModalOpen(false);
    await loadData();
  };

  // Group documents by application
  const groupedDocs: Record<string, { app: Application | null; docs: ApplicationDocument[] }> = {};

  documents.forEach((doc) => {
    const app = applications.find((a) => a.id === doc.application_id) || null;
    const companyName = app ? app.company : 'Unassigned Documents';

    // Search filtering
    const matches =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.type.toLowerCase().includes(searchQuery.toLowerCase());

    if (matches) {
      if (!groupedDocs[doc.application_id]) {
        groupedDocs[doc.application_id] = { app, docs: [] };
      }
      groupedDocs[doc.application_id].docs.push(doc);
    }
  });

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading documents library...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Global Documents Vault
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access CVs, Cover Letters, Portfolios, and Job Descriptions grouped by application.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="py-2.5 px-5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md w-full">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
        <input
          type="text"
          placeholder="Search documents by file name, type, or company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d121d] text-xs font-medium focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Grouped Application Sections */}
      <div className="space-y-6">
        {Object.keys(groupedDocs).length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold">No documents found.</p>
            <p className="text-xs text-slate-500 mt-1">Upload CVs or Cover Letters to get started.</p>
          </div>
        ) : (
          Object.entries(groupedDocs).map(([appId, group]) => (
            <div
              key={appId}
              className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm cyber-card"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {group.app ? group.app.company : 'Unassigned Company'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {group.app ? group.app.position : ''} • {group.docs.length} document(s)
                    </p>
                  </div>
                </div>

                {group.app && (
                  <Link
                    href={`/applications/${group.app.id}`}
                    className="text-xs font-semibold text-cyan-500 hover:underline flex items-center gap-1"
                  >
                    View Application <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.docs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#07090e] space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          {doc.type}
                        </span>
                        <button
                          onClick={() => handleDelete(doc.id, doc.name)}
                          className="text-slate-400 hover:text-rose-400 p-0.5"
                          title="Delete Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="font-semibold text-xs truncate" title={doc.name}>
                        {doc.name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {(doc.file_size / 1024).toFixed(1)} KB • {new Date(doc.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs font-semibold">
                      <button
                        onClick={() => setSelectedDocForViewer(doc)}
                        className="text-cyan-500 hover:text-cyan-400"
                      >
                        Preview In-App
                      </button>

                      <a
                        href={doc.file_url}
                        download={doc.name}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 text-[11px]"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* In-App Document Viewer Popup */}
      {selectedDocForViewer && (
        <DocumentViewerModal
          document={selectedDocForViewer}
          onClose={() => setSelectedDocForViewer(null)}
        />
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-base text-cyan-400">Upload New Document</h3>
            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Target Application *</label>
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
                <label className="block text-xs font-semibold mb-1">Document Type</label>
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
                <label className="block text-xs font-semibold mb-1">File *</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setUploadFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500/10 file:text-cyan-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-cyan-500 text-white rounded-xl shadow-md"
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
