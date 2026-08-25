'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Bell,
  MessageSquare,
  Database,
  Check,
  Save,
  ShieldCheck,
  Zap,
  RefreshCw
} from 'lucide-react';
import { AppSettings } from '@/types';
import { getSettings, updateSettings, initStorageDefaults } from '@/lib/storage';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { useApp } from '@/context/AppContext';

export default function SettingsPage() {
  const { theme, toggleTheme, updateAppSettings, reloadAllData } = useApp();
  const [settings, setSettingsState] = useState<AppSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      const s = await getSettings();
      setSettingsState(s);
    }
    load();
  }, []);

  if (!settings) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-500">Loading settings configuration...</p>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateAppSettings(settings);
    setSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetStorage = () => {
    if (confirm('Reset local storage cache to initial demo data?')) {
      localStorage.clear();
      initStorageDefaults();
      reloadAllData();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Settings & Integrations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure application appearance, notification preferences, and optional WhatsApp integration.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: APPEARANCE */}
        <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800/80">
            <Sun className="w-5 h-5 text-amber-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Appearance & Theme
            </h2>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Interface Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current active theme: <span className="font-bold uppercase">{theme}</span> mode
              </p>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#07090e] text-xs font-semibold flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" /> Switch to Light
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-600" /> Switch to Dark
                </>
              )}
            </button>
          </div>
        </div>

        {/* SECTION 2: IN-APP NOTIFICATIONS */}
        <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800/80">
            <Bell className="w-5 h-5 text-cyan-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              In-App Notification Alerts
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Interview Reminders
              </span>
              <input
                type="checkbox"
                checked={settings.interview_reminders}
                onChange={(e) =>
                  setSettingsState({ ...settings, interview_reminders: e.target.checked })
                }
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Application Deadline Reminders
              </span>
              <input
                type="checkbox"
                checked={settings.deadline_reminders}
                onChange={(e) =>
                  setSettingsState({ ...settings, deadline_reminders: e.target.checked })
                }
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Follow-up Reminders
              </span>
              <input
                type="checkbox"
                checked={settings.followup_reminders}
                onChange={(e) =>
                  setSettingsState({ ...settings, followup_reminders: e.target.checked })
                }
                className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500"
              />
            </label>
          </div>
        </div>

        {/* SECTION 3: WHATSAPP INTEGRATION */}
        <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5 text-emerald-500" />
              <div>
                <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
                  WhatsApp Integration (Optional)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Connect Twilio or custom WhatsApp webhook provider for automated alerts
                </p>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.whatsapp_enabled}
                onChange={(e) =>
                  setSettingsState({ ...settings, whatsapp_enabled: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          {settings.whatsapp_enabled && (
            <div className="space-y-4 pt-2 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    WhatsApp Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+6281234567890"
                    value={settings.whatsapp_phone}
                    onChange={(e) =>
                      setSettingsState({ ...settings, whatsapp_phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    API Secret / Token Key
                  </label>
                  <input
                    type="password"
                    placeholder="sk_test_..."
                    value={settings.whatsapp_api_key}
                    onChange={(e) =>
                      setSettingsState({ ...settings, whatsapp_api_key: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Webhook Dispatch URL
                </label>
                <input
                  type="url"
                  placeholder="https://api.twilio.com/..."
                  value={settings.whatsapp_webhook_url}
                  onChange={(e) =>
                    setSettingsState({ ...settings, whatsapp_webhook_url: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-[#07090e] text-xs font-mono"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Notification Triggers
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.notify_interview}
                      onChange={(e) =>
                        setSettingsState({ ...settings, notify_interview: e.target.checked })
                      }
                      className="rounded text-emerald-500"
                    />
                    <span>Interview Reminder</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.notify_deadline}
                      onChange={(e) =>
                        setSettingsState({ ...settings, notify_deadline: e.target.checked })
                      }
                      className="rounded text-emerald-500"
                    />
                    <span>Deadline Reminder</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.notify_followup}
                      onChange={(e) =>
                        setSettingsState({ ...settings, notify_followup: e.target.checked })
                      }
                      className="rounded text-emerald-500"
                    />
                    <span>Follow-up Reminder</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={settings.notify_expired}
                      onChange={(e) =>
                        setSettingsState({ ...settings, notify_expired: e.target.checked })
                      }
                      className="rounded text-emerald-500"
                    />
                    <span>Application Expired</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: DATABASE & PERSISTENCE */}
        <div className="bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm cyber-card">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800/80">
            <Database className="w-5 h-5 text-purple-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Database & Storage Status
            </h2>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div
                className={`w-3 h-3 rounded-full ${
                  isSupabaseConfigured ? 'bg-emerald-400 animate-ping' : 'bg-cyan-400'
                }`}
              />
              <div>
                <p className="font-bold text-xs">
                  {isSupabaseConfigured
                    ? 'Connected to Supabase PostgreSQL Database'
                    : 'Active Mode: Standalone Browser Local Storage Adapter'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isSupabaseConfigured
                    ? 'Supabase credentials loaded from environment variables.'
                    : 'To connect Supabase, fill NEXT_PUBLIC_SUPABASE_URL in .env.local'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetStorage}
              className="py-1.5 px-3 rounded-lg border border-rose-500/20 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Cache
            </button>
          </div>
        </div>

        {/* Action Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {savedSuccess && (
            <span className="text-xs font-semibold text-emerald-500 flex items-center gap-1">
              <Check className="w-4 h-4" /> Settings saved successfully!
            </span>
          )}

          <button
            type="submit"
            disabled={saving}
            className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-semibold text-xs shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-pink-400 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
