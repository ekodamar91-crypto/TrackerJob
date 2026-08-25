'use client';

import React from 'react';
import { X, Download, FileText, ExternalLink } from 'lucide-react';
import { ApplicationDocument } from '@/types';

interface DocumentViewerModalProps {
  document: ApplicationDocument;
  onClose: () => void;
}

export function DocumentViewerModal({ document, onClose }: DocumentViewerModalProps) {
  const isPdf =
    document.file_type.includes('pdf') ||
    document.name.toLowerCase().endsWith('.pdf');

  const isImage =
    document.file_type.includes('image') ||
    /\.(png|jpe?g|webp|gif|svg)$/i.test(document.name);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-cyan-500/40 rounded-2xl shadow-2xl shadow-cyan-500/10 w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden transition-all">
        {/* Header */}
        <div className="p-4 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-[#0a0e17]/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate max-w-xs sm:max-w-md">
                {document.name}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Category: {document.type} • {(document.file_size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={document.file_url}
              download={document.name}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-semibold text-xs shadow-md shadow-cyan-500/20 hover:from-cyan-400 hover:to-pink-400 transition-all flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </a>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="flex-1 bg-slate-100 dark:bg-[#07090e] p-4 flex items-center justify-center overflow-auto relative">
          {isPdf ? (
            <iframe
              src={`${document.file_url}#toolbar=0`}
              className="w-full h-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white"
              title={document.name}
            />
          ) : isImage ? (
            <img
              src={document.file_url}
              alt={document.name}
              className="max-w-full max-h-full object-contain rounded-xl shadow-lg"
            />
          ) : (
            <div className="text-center p-8 space-y-4">
              <FileText className="w-16 h-16 text-slate-400 mx-auto" />
              <div>
                <h4 className="font-bold text-base">Preview not available directly in browser</h4>
                <p className="text-xs text-slate-500 mt-1">
                  You can download the file directly to view it on your device.
                </p>
              </div>
              <a
                href={document.file_url}
                download={document.name}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 text-white font-semibold text-xs shadow-md shadow-cyan-500/20"
              >
                <Download className="w-4 h-4" /> Download File Now
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
