import { Application, ApplicationEvent, Interview, ApplicationDocument, NotificationItem, AppSettings } from '@/types';

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-1',
    company: 'PT Tech Inovasi Utama',
    position: 'Senior Frontend Developer',
    location: 'Jakarta',
    work_type: 'Hybrid',
    employment_type: 'Full-time',
    job_url: 'https://linkedin.com/jobs/view/12345678',
    application_date: '2026-08-15',
    deadline: '2026-08-30',
    salary_min: 15000000,
    salary_max: 22000000,
    salary_currency: 'IDR',
    status: 'Interview',
    source: 'LinkedIn',
    recruiter_name: 'Budi Santoso',
    recruiter_contact: 'budi.santoso@techinovasi.co.id',
    notes: 'Requires strong React, Next.js, and TypeScript skills. 3 rounds of interviews total.',
    created_at: '2026-08-15T09:00:00.000Z',
    updated_at: '2026-08-20T14:30:00.000Z'
  },
  {
    id: 'app-2',
    company: 'Nexa Digital Global',
    position: 'Fullstack Engineer',
    location: 'Bandung / Remote',
    work_type: 'Remote',
    employment_type: 'Full-time',
    job_url: 'https://glints.com/opportunities/jobs/987654',
    application_date: '2026-08-18',
    deadline: '2026-09-05',
    salary_min: 18000000,
    salary_max: 25000000,
    salary_currency: 'IDR',
    status: 'Technical Test',
    source: 'Glints',
    recruiter_name: 'Siti Rahma',
    recruiter_contact: 'siti@nexadigital.io',
    notes: 'Take-home tech test assigned. 48 hours to complete node.js API + Next.js dashboard.',
    created_at: '2026-08-18T10:15:00.000Z',
    updated_at: '2026-08-22T11:00:00.000Z'
  },
  {
    id: 'app-3',
    company: 'Fintech Nusantara Solutions',
    position: 'Lead Software Engineer',
    location: 'Jakarta South',
    work_type: 'On-site',
    employment_type: 'Full-time',
    job_url: 'https://jobstreet.co.id/job/778899',
    application_date: '2026-08-10',
    deadline: '2026-08-25',
    salary_min: 25000000,
    salary_max: 32000000,
    salary_currency: 'IDR',
    status: 'Offer',
    source: 'JobStreet',
    recruiter_name: 'Dewi Lestari',
    recruiter_contact: 'dewi.l@fintechnusantara.com',
    notes: 'Received initial offer letter. Negotiating start date and health benefit package.',
    created_at: '2026-08-10T11:00:00.000Z',
    updated_at: '2026-08-24T16:45:00.000Z'
  },
  {
    id: 'app-4',
    company: 'Cyber Cloud Systems',
    position: 'DevOps / Cloud Specialist',
    location: 'Surabaya',
    work_type: 'Hybrid',
    employment_type: 'Contract',
    job_url: 'https://cybercloud.io/careers',
    application_date: '2026-08-01',
    deadline: '2026-08-14',
    salary_min: 16000000,
    salary_max: 20000000,
    salary_currency: 'IDR',
    status: 'Expired',
    source: 'Company Website',
    recruiter_name: 'Rian Hidayat',
    recruiter_contact: 'careers@cybercloud.io',
    notes: 'Deadline passed without screening feedback.',
    created_at: '2026-08-01T08:00:00.000Z',
    updated_at: '2026-08-15T00:00:00.000Z'
  },
  {
    id: 'app-5',
    company: 'Hyperion Analytics Lab',
    position: 'Data Analyst / BI Specialist',
    location: 'Jakarta Central',
    work_type: 'Hybrid',
    employment_type: 'Full-time',
    job_url: 'https://linkedin.com/jobs/view/998811',
    application_date: '2026-08-20',
    deadline: '2026-09-10',
    salary_min: 12000000,
    salary_max: 17000000,
    salary_currency: 'IDR',
    status: 'Screening',
    source: 'Referral',
    recruiter_name: 'Andi Wijaya',
    recruiter_contact: 'andi.w@hyperionlabs.ai',
    notes: 'Referred by former colleague. Waiting for HR screening call schedule.',
    created_at: '2026-08-20T14:20:00.000Z',
    updated_at: '2026-08-21T09:30:00.000Z'
  },
  {
    id: 'app-6',
    company: 'Vanguard Software Inc',
    position: 'UI/UX Engineer',
    location: 'Remote',
    work_type: 'Remote',
    employment_type: 'Full-time',
    job_url: 'https://vanguard.tech/careers/uiux',
    application_date: '2026-08-23',
    deadline: '2026-09-15',
    salary_min: 20000000,
    salary_max: 28000000,
    salary_currency: 'IDR',
    status: 'Wishlist',
    source: 'Company Website',
    recruiter_name: null,
    recruiter_contact: null,
    notes: 'Preparing custom portfolio and resume tailored for US remote role.',
    created_at: '2026-08-23T16:00:00.000Z',
    updated_at: '2026-08-23T16:00:00.000Z'
  }
];

export const INITIAL_EVENTS: ApplicationEvent[] = [
  {
    id: 'evt-1',
    application_id: 'app-1',
    title: 'Application Submitted',
    description: 'Submitted via LinkedIn Easy Apply with updated resume.',
    event_type: 'status_change',
    event_date: '2026-08-15T09:00:00.000Z',
    created_at: '2026-08-15T09:00:00.000Z'
  },
  {
    id: 'evt-2',
    application_id: 'app-1',
    title: 'Recruiter HR Screening',
    description: 'Call with Budi Santoso (HR Manager). Discussed career history and salary expectations.',
    event_type: 'interview',
    event_date: '2026-08-18T10:00:00.000Z',
    created_at: '2026-08-18T10:00:00.000Z'
  },
  {
    id: 'evt-3',
    application_id: 'app-1',
    title: 'User / Technical Interview Scheduled',
    description: 'Scheduled meeting with Engineering Lead on Google Meet.',
    event_type: 'interview',
    event_date: '2026-08-26T14:00:00.000Z',
    created_at: '2026-08-20T14:30:00.000Z'
  },
  {
    id: 'evt-4',
    application_id: 'app-2',
    title: 'Take-home Test Received',
    description: 'Received Node.js / React project specifications via email.',
    event_type: 'test',
    event_date: '2026-08-22T11:00:00.000Z',
    created_at: '2026-08-22T11:00:00.000Z'
  },
  {
    id: 'evt-5',
    application_id: 'app-3',
    title: 'Official Offer Letter Received',
    description: 'Base salary 28M + health insurance + performance bonus.',
    event_type: 'status_change',
    event_date: '2026-08-24T16:45:00.000Z',
    created_at: '2026-08-24T16:45:00.000Z'
  }
];

export const INITIAL_INTERVIEWS: Interview[] = [
  {
    id: 'int-1',
    application_id: 'app-1',
    type: 'Technical Interview',
    scheduled_at: new Date(Date.now() + 86400000 * 1).toISOString(), // Tomorrow
    duration: 60,
    interviewer: 'Agus Pratama (Lead Frontend)',
    meeting_url: 'https://meet.google.com/abc-defg-hij',
    location: 'Google Meet',
    notes: 'Review React server components, system design, state management, and Tailwind architecture.',
    result: 'Pending',
    created_at: '2026-08-20T14:30:00.000Z',
    updated_at: '2026-08-20T14:30:00.000Z'
  },
  {
    id: 'int-2',
    application_id: 'app-2',
    type: 'User Interview',
    scheduled_at: new Date(Date.now() + 86400000 * 4).toISOString(), // 4 days later
    duration: 45,
    interviewer: 'Sarah Jenkins (VP of Product)',
    meeting_url: 'https://zoom.us/j/9988776655',
    location: 'Zoom',
    notes: 'Cultural fit and deep-dive into fullstack system architecture experience.',
    result: 'Pending',
    created_at: '2026-08-22T12:00:00.000Z',
    updated_at: '2026-08-22T12:00:00.000Z'
  }
];

export const INITIAL_DOCUMENTS: ApplicationDocument[] = [
  {
    id: 'doc-1',
    application_id: 'app-1',
    name: 'Resume_Frontend_2026.pdf',
    type: 'CV',
    file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    file_path: 'app-1/Resume_Frontend_2026.pdf',
    file_type: 'application/pdf',
    file_size: 245000,
    uploaded_at: '2026-08-15T09:05:00.000Z'
  },
  {
    id: 'doc-2',
    application_id: 'app-1',
    name: 'Cover_Letter_PT_Tech_Inovasi.pdf',
    type: 'Cover Letter',
    file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    file_path: 'app-1/Cover_Letter_PT_Tech_Inovasi.pdf',
    file_type: 'application/pdf',
    file_size: 112000,
    uploaded_at: '2026-08-15T09:06:00.000Z'
  },
  {
    id: 'doc-3',
    application_id: 'app-2',
    name: 'Fullstack_Portfolio_CaseStudy.pdf',
    type: 'Portfolio',
    file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    file_path: 'app-2/Fullstack_Portfolio_CaseStudy.pdf',
    file_type: 'application/pdf',
    file_size: 1540000,
    uploaded_at: '2026-08-18T10:20:00.000Z'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    application_id: 'app-1',
    title: 'Upcoming Technical Interview Tomorrow',
    message: 'Technical Interview with PT Tech Inovasi Utama scheduled for tomorrow at 14:00.',
    type: 'interview',
    due_date: new Date(Date.now() + 86400000 * 1).toISOString(),
    read: false,
    created_at: new Date().toISOString()
  },
  {
    id: 'notif-2',
    application_id: 'app-2',
    title: 'Technical Test Submission Approaching',
    message: 'Nexa Digital Global take-home test deadline is approaching in 2 days.',
    type: 'test',
    due_date: new Date(Date.now() + 86400000 * 2).toISOString(),
    read: false,
    created_at: new Date().toISOString()
  },
  {
    id: 'notif-3',
    application_id: 'app-4',
    title: 'Application Expired',
    message: 'Cyber Cloud Systems application deadline passed without response.',
    type: 'expired',
    due_date: '2026-08-14T00:00:00.000Z',
    read: true,
    created_at: '2026-08-15T00:00:00.000Z'
  }
];

export const INITIAL_SETTINGS: AppSettings = {
  theme: 'dark',
  notifications_enabled: true,
  interview_reminders: true,
  deadline_reminders: true,
  followup_reminders: true,
  whatsapp_enabled: false,
  whatsapp_phone: '+6281234567890',
  whatsapp_webhook_url: 'https://api.twilio.com/2010-04-01/Accounts/AC_SAMPLE/Messages.json',
  whatsapp_api_key: 'sk_test_cyberpunk_whatsapp_key',
  notify_interview: true,
  notify_deadline: true,
  notify_followup: true,
  notify_expired: true
};
