export type ApplicationStatus =
  | 'Wishlist'
  | 'Applied'
  | 'Screening'
  | 'Interview'
  | 'Technical Test'
  | 'HR Interview'
  | 'Offer'
  | 'Accepted'
  | 'Rejected'
  | 'Withdrawn'
  | 'Expired';

export type WorkType = 'Remote' | 'Hybrid' | 'On-site';

export type EmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Internship'
  | 'Contract'
  | 'Freelance'
  | 'Other';

export type ApplicationSource =
  | 'LinkedIn'
  | 'JobStreet'
  | 'Glints'
  | 'Company Website'
  | 'Referral'
  | 'Campus'
  | 'Other';

export interface Application {
  id: string;
  company: string;
  position: string;
  location: string;
  work_type: WorkType;
  employment_type: EmploymentType;
  job_url: string;
  application_date: string; // YYYY-MM-DD
  deadline: string | null; // YYYY-MM-DD
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  status: ApplicationStatus;
  source: ApplicationSource;
  recruiter_name: string | null;
  recruiter_contact: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type TimelineEventType =
  | 'status_change'
  | 'interview'
  | 'test'
  | 'deadline'
  | 'note'
  | 'general';

export interface ApplicationEvent {
  id: string;
  application_id: string;
  title: string;
  description: string | null;
  event_type: TimelineEventType;
  event_date: string;
  created_at: string;
}

export type InterviewType =
  | 'HR Interview'
  | 'Technical Interview'
  | 'User Interview'
  | 'Manager Interview'
  | 'Final Interview'
  | 'Other';

export interface Interview {
  id: string;
  application_id: string;
  type: InterviewType;
  scheduled_at: string; // ISO String
  duration: number; // minutes
  interviewer: string | null;
  meeting_url: string | null;
  location: string | null;
  notes: string | null;
  result: 'Passed' | 'Failed' | 'Pending' | 'Cancelled' | null;
  created_at: string;
  updated_at: string;
}

export type DocumentCategory =
  | 'CV'
  | 'Cover Letter'
  | 'Job Description'
  | 'Portfolio'
  | 'Certificate'
  | 'Other';

export interface ApplicationDocument {
  id: string;
  application_id: string;
  name: string;
  type: DocumentCategory;
  file_url: string;
  file_path: string;
  file_type: string;
  file_size: number;
  uploaded_at: string;
}

export type NotificationType =
  | 'interview'
  | 'deadline'
  | 'test'
  | 'followup'
  | 'expired'
  | 'system';

export interface NotificationItem {
  id: string;
  application_id: string | null;
  title: string;
  message: string;
  type: NotificationType;
  due_date: string | null;
  read: boolean;
  created_at: string;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notifications_enabled: boolean;
  interview_reminders: boolean;
  deadline_reminders: boolean;
  followup_reminders: boolean;
  whatsapp_enabled: boolean;
  whatsapp_phone: string;
  whatsapp_webhook_url: string;
  whatsapp_api_key: string;
  notify_interview: boolean;
  notify_deadline: boolean;
  notify_followup: boolean;
  notify_expired: boolean;
}
