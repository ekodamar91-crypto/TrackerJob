'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppSettings, NotificationItem } from '@/types';
import { getSettings, getNotifications, updateSettings as saveSettings } from '@/lib/storage';

interface AppContextType {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isAddModalOpen: boolean;
  openAddModal: () => void;
  closeAddModal: () => void;
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  settings: AppSettings;
  updateAppSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
  triggerRefresh: number;
  reloadAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [triggerRefresh, setTriggerRefresh] = useState(0);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    notifications_enabled: true,
    interview_reminders: true,
    deadline_reminders: true,
    followup_reminders: true,
    whatsapp_enabled: false,
    whatsapp_phone: '',
    whatsapp_webhook_url: '',
    whatsapp_api_key: '',
    notify_interview: true,
    notify_deadline: true,
    notify_followup: true,
    notify_expired: true
  });

  const reloadAllData = () => {
    setTriggerRefresh((prev) => prev + 1);
  };

  const refreshNotifications = async () => {
    try {
      const list = await getNotifications();
      const unread = list.filter((n) => !n.read).length;
      setUnreadCount(unread);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    async function load() {
      const s = await getSettings();
      setSettings(s);
      const activeTheme = s.theme === 'light' ? 'light' : 'dark';
      setTheme(activeTheme);
      if (activeTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      await refreshNotifications();
    }
    load();
  }, [triggerRefresh]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    const updated = await saveSettings({ theme: newTheme });
    setSettings(updated);
  };

  const updateAppSettings = async (newSettings: Partial<AppSettings>) => {
    const updated = await saveSettings(newSettings);
    setSettings(updated);
    if (newSettings.theme) {
      setTheme(newSettings.theme === 'light' ? 'light' : 'dark');
    }
  };

  const openAddModal = () => setIsAddModalOpen(true);
  const closeAddModal = () => setIsAddModalOpen(false);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        isAddModalOpen,
        openAddModal,
        closeAddModal,
        unreadCount,
        refreshNotifications,
        settings,
        updateAppSettings,
        triggerRefresh,
        reloadAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
