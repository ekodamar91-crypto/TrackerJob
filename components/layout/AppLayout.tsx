'use client';

import React from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { AddEditApplicationModal } from '@/components/applications/AddEditApplicationModal';
import { useApp } from '@/context/AppContext';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAddModalOpen, closeAddModal, reloadAllData } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-200">
      <Sidebar />
      <MobileNav />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 pt-14 md:pt-0 pb-16 md:pb-0 min-h-screen flex flex-col">
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>

      {/* Global Add Application Modal */}
      {isAddModalOpen && (
        <AddEditApplicationModal
          isOpen={isAddModalOpen}
          onClose={closeAddModal}
          onSuccess={() => {
            reloadAllData();
          }}
        />
      )}
    </div>
  );
}
