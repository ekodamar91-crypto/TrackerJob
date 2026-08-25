import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  Application,
  ApplicationEvent,
  Interview,
  ApplicationDocument,
  NotificationItem,
  AppSettings,
  ApplicationStatus
} from '@/types';
import {
  INITIAL_APPLICATIONS,
  INITIAL_EVENTS,
  INITIAL_INTERVIEWS,
  INITIAL_DOCUMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS
} from './initialData';

const KEYS = {
  APPLICATIONS: 'job_tracker_applications',
  EVENTS: 'job_tracker_events',
  INTERVIEWS: 'job_tracker_interviews',
  DOCUMENTS: 'job_tracker_documents',
  NOTIFICATIONS: 'job_tracker_notifications',
  SETTINGS: 'job_tracker_settings'
};

function getLocal<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setLocal<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
}

// Initialize Local Storage defaults if empty
export function initStorageDefaults() {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(KEYS.APPLICATIONS)) {
    setLocal(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  }
  if (!localStorage.getItem(KEYS.EVENTS)) {
    setLocal(KEYS.EVENTS, INITIAL_EVENTS);
  }
  if (!localStorage.getItem(KEYS.INTERVIEWS)) {
    setLocal(KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  }
  if (!localStorage.getItem(KEYS.DOCUMENTS)) {
    setLocal(KEYS.DOCUMENTS, INITIAL_DOCUMENTS);
  }
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
    setLocal(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  }
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    setLocal(KEYS.SETTINGS, INITIAL_SETTINGS);
  }
}

// Helper to generate UUIDs locally
export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ==========================================
// 1. APPLICATIONS CRUD
// ==========================================
export async function getApplications(): Promise<Application[]> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('updated_at', { ascending: false });
    if (!error && data) return data as Application[];
  }
  return getLocal<Application[]>(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
}

export async function getApplicationById(id: string): Promise<Application | null> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('id', id)
      .single();
    if (!error && data) return data as Application;
  }
  const apps = getLocal<Application[]>(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  return apps.find((a) => a.id === id) || null;
}

export async function createApplication(
  appData: Omit<Application, 'id' | 'created_at' | 'updated_at'>
): Promise<Application> {
  initStorageDefaults();
  const now = new Date().toISOString();
  const newApp: Application = {
    ...appData,
    id: generateUUID(),
    created_at: now,
    updated_at: now
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('applications')
      .insert([newApp])
      .select()
      .single();
    if (!error && data) return data as Application;
  }

  const apps = getLocal<Application[]>(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  const updatedApps = [newApp, ...apps];
  setLocal(KEYS.APPLICATIONS, updatedApps);

  // Automatically create initial timeline event
  await createApplicationEvent({
    application_id: newApp.id,
    title: 'Application Created',
    description: `Added application for ${newApp.position} at ${newApp.company} with status "${newApp.status}".`,
    event_type: 'status_change',
    event_date: now
  });

  return newApp;
}

export async function updateApplication(
  id: string,
  updates: Partial<Application>
): Promise<Application | null> {
  initStorageDefaults();
  const now = new Date().toISOString();
  const fullUpdates = { ...updates, updated_at: now };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('applications')
      .update(fullUpdates)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) return data as Application;
  }

  const apps = getLocal<Application[]>(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  let updatedApp: Application | null = null;
  const updatedList = apps.map((a) => {
    if (a.id === id) {
      updatedApp = { ...a, ...fullUpdates };
      return updatedApp;
    }
    return a;
  });
  setLocal(KEYS.APPLICATIONS, updatedList);
  return updatedApp;
}

export async function updateApplicationStatus(
  id: string,
  newStatus: ApplicationStatus,
  note?: string
): Promise<Application | null> {
  const app = await getApplicationById(id);
  if (!app) return null;

  const oldStatus = app.status;
  if (oldStatus === newStatus) return app;

  const updated = await updateApplication(id, { status: newStatus });

  // Log timeline event automatically
  await createApplicationEvent({
    application_id: id,
    title: `Status updated to ${newStatus}`,
    description: note || `Changed status from "${oldStatus}" to "${newStatus}".`,
    event_type: 'status_change',
    event_date: new Date().toISOString()
  });

  return updated;
}

export async function deleteApplication(id: string): Promise<boolean> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('applications').delete().eq('id', id);
    if (!error) return true;
  }

  const apps = getLocal<Application[]>(KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
  setLocal(
    KEYS.APPLICATIONS,
    apps.filter((a) => a.id !== id)
  );

  // Clean local cascade items
  const events = getLocal<ApplicationEvent[]>(KEYS.EVENTS, INITIAL_EVENTS);
  setLocal(
    KEYS.EVENTS,
    events.filter((e) => e.application_id !== id)
  );

  const interviews = getLocal<Interview[]>(KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  setLocal(
    KEYS.INTERVIEWS,
    interviews.filter((i) => i.application_id !== id)
  );

  const docs = getLocal<ApplicationDocument[]>(KEYS.DOCUMENTS, INITIAL_DOCUMENTS);
  setLocal(
    KEYS.DOCUMENTS,
    docs.filter((d) => d.application_id !== id)
  );

  return true;
}

// ==========================================
// 2. TIMELINE EVENTS CRUD
// ==========================================
export async function getApplicationEvents(applicationId?: string): Promise<ApplicationEvent[]> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('application_events').select('*').order('event_date', { ascending: false });
    if (applicationId) {
      query = query.eq('application_id', applicationId);
    }
    const { data, error } = await query;
    if (!error && data) return data as ApplicationEvent[];
  }

  const events = getLocal<ApplicationEvent[]>(KEYS.EVENTS, INITIAL_EVENTS);
  const filtered = applicationId ? events.filter((e) => e.application_id === applicationId) : events;
  return filtered.sort((a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime());
}

export async function createApplicationEvent(
  eventData: Omit<ApplicationEvent, 'id' | 'created_at'>
): Promise<ApplicationEvent> {
  initStorageDefaults();
  const now = new Date().toISOString();
  const newEvent: ApplicationEvent = {
    ...eventData,
    id: generateUUID(),
    created_at: now
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('application_events')
      .insert([newEvent])
      .select()
      .single();
    if (!error && data) return data as ApplicationEvent;
  }

  const events = getLocal<ApplicationEvent[]>(KEYS.EVENTS, INITIAL_EVENTS);
  setLocal(KEYS.EVENTS, [newEvent, ...events]);
  return newEvent;
}

// ==========================================
// 3. INTERVIEWS CRUD
// ==========================================
export async function getInterviews(applicationId?: string): Promise<Interview[]> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('interviews').select('*').order('scheduled_at', { ascending: true });
    if (applicationId) {
      query = query.eq('application_id', applicationId);
    }
    const { data, error } = await query;
    if (!error && data) return data as Interview[];
  }

  const interviews = getLocal<Interview[]>(KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  const filtered = applicationId ? interviews.filter((i) => i.application_id === applicationId) : interviews;
  return filtered.sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
}

export async function createInterview(
  interviewData: Omit<Interview, 'id' | 'created_at' | 'updated_at'>
): Promise<Interview> {
  initStorageDefaults();
  const now = new Date().toISOString();
  const newInterview: Interview = {
    ...interviewData,
    id: generateUUID(),
    created_at: now,
    updated_at: now
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('interviews')
      .insert([newInterview])
      .select()
      .single();
    if (!error && data) return data as Interview;
  }

  const interviews = getLocal<Interview[]>(KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  setLocal(KEYS.INTERVIEWS, [...interviews, newInterview]);

  // Log timeline event
  await createApplicationEvent({
    application_id: newInterview.application_id,
    title: `${newInterview.type} Scheduled`,
    description: `Interview scheduled for ${new Date(newInterview.scheduled_at).toLocaleString()}.`,
    event_type: 'interview',
    event_date: now
  });

  return newInterview;
}

export async function updateInterview(
  id: string,
  updates: Partial<Interview>
): Promise<Interview | null> {
  initStorageDefaults();
  const now = new Date().toISOString();
  const fullUpdates = { ...updates, updated_at: now };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('interviews')
      .update(fullUpdates)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) return data as Interview;
  }

  const interviews = getLocal<Interview[]>(KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  let updatedInt: Interview | null = null;
  const updatedList = interviews.map((i) => {
    if (i.id === id) {
      updatedInt = { ...i, ...fullUpdates };
      return updatedInt;
    }
    return i;
  });
  setLocal(KEYS.INTERVIEWS, updatedList);
  return updatedInt;
}

export async function deleteInterview(id: string): Promise<boolean> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('interviews').delete().eq('id', id);
    if (!error) return true;
  }

  const interviews = getLocal<Interview[]>(KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
  setLocal(
    KEYS.INTERVIEWS,
    interviews.filter((i) => i.id !== id)
  );
  return true;
}

// ==========================================
// 4. DOCUMENTS CRUD & STORAGE
// ==========================================
export async function getDocuments(applicationId?: string): Promise<ApplicationDocument[]> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('documents').select('*').order('uploaded_at', { ascending: false });
    if (applicationId) {
      query = query.eq('application_id', applicationId);
    }
    const { data, error } = await query;
    if (!error && data) return data as ApplicationDocument[];
  }

  const docs = getLocal<ApplicationDocument[]>(KEYS.DOCUMENTS, INITIAL_DOCUMENTS);
  return applicationId ? docs.filter((d) => d.application_id === applicationId) : docs;
}

export async function uploadDocument(
  file: File,
  applicationId: string,
  docType: ApplicationDocument['type']
): Promise<ApplicationDocument> {
  initStorageDefaults();
  const docId = generateUUID();
  const now = new Date().toISOString();
  const fileName = file.name;
  const filePath = `${applicationId}/${docId}_${fileName}`;

  let publicUrl = '';

  if (isSupabaseConfigured && supabase) {
    const { error: uploadError } = await supabase.storage
      .from('job-documents')
      .upload(filePath, file);

    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from('job-documents')
        .getPublicUrl(filePath);
      publicUrl = urlData.publicUrl;
    }
  }

  // Fallback if local storage or file URL generation
  if (!publicUrl) {
    publicUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  }

  const newDoc: ApplicationDocument = {
    id: docId,
    application_id: applicationId,
    name: fileName,
    type: docType,
    file_url: publicUrl,
    file_path: filePath,
    file_type: file.type || 'application/pdf',
    file_size: file.size,
    uploaded_at: now
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('documents')
      .insert([newDoc])
      .select()
      .single();
    if (!error && data) return data as ApplicationDocument;
  }

  const docs = getLocal<ApplicationDocument[]>(KEYS.DOCUMENTS, INITIAL_DOCUMENTS);
  setLocal(KEYS.DOCUMENTS, [newDoc, ...docs]);

  // Create timeline event
  await createApplicationEvent({
    application_id: applicationId,
    title: `Document Uploaded: ${fileName}`,
    description: `Uploaded ${docType} document (${(file.size / 1024).toFixed(1)} KB).`,
    event_type: 'note',
    event_date: now
  });

  return newDoc;
}

export async function deleteDocument(id: string): Promise<boolean> {
  initStorageDefaults();
  const docs = getLocal<ApplicationDocument[]>(KEYS.DOCUMENTS, INITIAL_DOCUMENTS);
  const docToDelete = docs.find((d) => d.id === id);

  if (isSupabaseConfigured && supabase && docToDelete) {
    await supabase.storage.from('job-documents').remove([docToDelete.file_path]);
    await supabase.from('documents').delete().eq('id', id);
  }

  setLocal(
    KEYS.DOCUMENTS,
    docs.filter((d) => d.id !== id)
  );
  return true;
}

// ==========================================
// 5. NOTIFICATIONS CRUD
// ==========================================
export async function getNotifications(): Promise<NotificationItem[]> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) return data as NotificationItem[];
  }

  return getLocal<NotificationItem[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}

export async function createNotification(
  notifData: Omit<NotificationItem, 'id' | 'created_at' | 'read'>
): Promise<NotificationItem> {
  initStorageDefaults();
  const now = new Date().toISOString();
  const newNotif: NotificationItem = {
    ...notifData,
    id: generateUUID(),
    read: false,
    created_at: now
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('notifications')
      .insert([newNotif])
      .select()
      .single();
    if (!error && data) return data as NotificationItem;
  }

  const notifs = getLocal<NotificationItem[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  setLocal(KEYS.NOTIFICATIONS, [newNotif, ...notifs]);
  return newNotif;
}

export async function markNotificationAsRead(id: string): Promise<boolean> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
  }

  const notifs = getLocal<NotificationItem[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  setLocal(
    KEYS.NOTIFICATIONS,
    notifs.map((n) => (n.id === id ? { ...n, read: true } : n))
  );
  return true;
}

export async function markAllNotificationsAsRead(): Promise<boolean> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    await supabase.from('notifications').update({ read: true }).neq('read', true);
  }

  const notifs = getLocal<NotificationItem[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  setLocal(
    KEYS.NOTIFICATIONS,
    notifs.map((n) => ({ ...n, read: true }))
  );
  return true;
}

// ==========================================
// 6. SETTINGS CRUD
// ==========================================
export async function getSettings(): Promise<AppSettings> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('id', 1)
      .single();
    if (!error && data) return data as AppSettings;
  }

  return getLocal<AppSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
}

export async function updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
  initStorageDefaults();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('settings')
      .update(updates)
      .eq('id', 1)
      .select()
      .single();
    if (!error && data) return data as AppSettings;
  }

  const current = getLocal<AppSettings>(KEYS.SETTINGS, INITIAL_SETTINGS);
  const updated = { ...current, ...updates };
  setLocal(KEYS.SETTINGS, updated);
  return updated;
}
