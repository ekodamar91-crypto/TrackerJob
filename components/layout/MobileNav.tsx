'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  Calendar as CalendarIcon,
  FileText,
  Bell,
  Settings,
  Plus,
  Zap,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function MobileNav() {
  const pathname = usePathname();
  const { theme, toggleTheme, openAddModal, unreadCount } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const primaryTabs: { name: string; href: string; icon: any; badge?: number | null }[] = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Applications', href: '/applications', icon: Briefcase },
    { name: 'Pipeline', href: '/pipeline', icon: Kanban },
    { name: 'Calendar', href: '/calendar', icon: CalendarIcon }
  ];

  const secondaryNavs = [
    { name: 'Documents', href: '/documents', icon: FileText },
    {
      name: 'Notifications',
      href: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null
    },
    { name: 'Settings', href: '/settings', icon: Settings }
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white/90 dark:bg-[#0a0e17]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 z-40 px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-pink-500 flex items-center justify-center text-white">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <span className="font-bold text-base bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">
            TrackerJob
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="p-1.5 rounded-lg bg-cyan-500 text-white shadow-md shadow-cyan-500/30 active:scale-95 transition-transform"
            aria-label="Add Application"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end">
          <div className="bg-white dark:bg-[#0d121d] rounded-t-2xl p-6 border-t border-cyan-500/30 max-h-[80vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Menu Navigation
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[...primaryTabs, ...secondaryNavs].map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-500 dark:text-cyan-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate">{item.name}</span>
                    {item.badge && (
                      <span className="ml-auto px-1.5 py-0.5 text-[10px] bg-pink-500 text-white rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" /> Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-slate-600" /> Dark Mode
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  openAddModal();
                }}
                className="py-2 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-medium text-xs shadow-md shadow-cyan-500/20"
              >
                + Add Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-[#0a0e17]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 px-2 flex items-center justify-around">
        {primaryTabs.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-all ${
                isActive
                  ? 'text-cyan-500 dark:text-cyan-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
