-- ========================================================
-- Personal Job Application Tracker - Supabase PostgreSQL Schema
-- ========================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. APPLICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL DEFAULT '',
    work_type VARCHAR(50) NOT NULL DEFAULT 'Hybrid' CHECK (work_type IN ('Remote', 'Hybrid', 'On-site')),
    employment_type VARCHAR(50) NOT NULL DEFAULT 'Full-time' CHECK (employment_type IN ('Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance', 'Other')),
    job_url TEXT DEFAULT '',
    application_date DATE NOT NULL DEFAULT CURRENT_DATE,
    deadline DATE,
    salary_min NUMERIC(12, 2),
    salary_max NUMERIC(12, 2),
    salary_currency VARCHAR(10) DEFAULT 'IDR',
    status VARCHAR(50) NOT NULL DEFAULT 'Wishlist' CHECK (status IN ('Wishlist', 'Applied', 'Screening', 'Interview', 'Technical Test', 'HR Interview', 'Offer', 'Accepted', 'Rejected', 'Withdrawn', 'Expired')),
    source VARCHAR(50) NOT NULL DEFAULT 'Other' CHECK (source IN ('LinkedIn', 'JobStreet', 'Glints', 'Company Website', 'Referral', 'Campus', 'Other')),
    recruiter_name VARCHAR(255),
    recruiter_contact TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for applications
CREATE INDEX IF NOT EXISTS idx_applications_status ON public.applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_company ON public.applications(company);
CREATE INDEX IF NOT EXISTS idx_applications_application_date ON public.applications(application_date);

-- 2. APPLICATION EVENTS (TIMELINE) TABLE
CREATE TABLE IF NOT EXISTS public.application_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(50) NOT NULL DEFAULT 'general' CHECK (event_type IN ('status_change', 'interview', 'test', 'deadline', 'note', 'general')),
    event_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for timeline events
CREATE INDEX IF NOT EXISTS idx_events_application_id ON public.application_events(application_id);

-- 3. INTERVIEWS TABLE
CREATE TABLE IF NOT EXISTS public.interviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL DEFAULT 'HR Interview' CHECK (type IN ('HR Interview', 'Technical Interview', 'User Interview', 'Manager Interview', 'Final Interview', 'Other')),
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration INTEGER NOT NULL DEFAULT 60, -- minutes
    interviewer VARCHAR(255),
    meeting_url TEXT,
    location VARCHAR(255),
    notes TEXT,
    result VARCHAR(50) CHECK (result IN ('Passed', 'Failed', 'Pending', 'Cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for interviews
CREATE INDEX IF NOT EXISTS idx_interviews_application_id ON public.interviews(application_id);
CREATE INDEX IF NOT EXISTS idx_interviews_scheduled_at ON public.interviews(scheduled_at);

-- 4. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'Other' CHECK (type IN ('CV', 'Cover Letter', 'Job Description', 'Portfolio', 'Certificate', 'Other')),
    file_url TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_type VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
    file_size INTEGER NOT NULL DEFAULT 0,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for documents
CREATE INDEX IF NOT EXISTS idx_documents_application_id ON public.documents(application_id);

-- 5. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'system' CHECK (type IN ('interview', 'deadline', 'test', 'followup', 'expired', 'system')),
    due_date TIMESTAMPTZ,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for notifications
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(read);

-- 6. SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    theme VARCHAR(20) NOT NULL DEFAULT 'dark',
    notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    interview_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    deadline_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    followup_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    whatsapp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_phone VARCHAR(50) DEFAULT '',
    whatsapp_webhook_url TEXT DEFAULT '',
    whatsapp_api_key TEXT DEFAULT '',
    notify_interview BOOLEAN NOT NULL DEFAULT TRUE,
    notify_deadline BOOLEAN NOT NULL DEFAULT TRUE,
    notify_followup BOOLEAN NOT NULL DEFAULT TRUE,
    notify_expired BOOLEAN NOT NULL DEFAULT TRUE
);

-- Initialize default settings
INSERT INTO public.settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Trigger to auto update updated_at timestamps
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_applications_updated_at
BEFORE UPDATE ON public.applications
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_interviews_updated_at
BEFORE UPDATE ON public.interviews
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ========================================================
-- Supabase Storage Setup Instructions:
-- 1. Go to Supabase Dashboard -> Storage -> Create a new bucket named `job-documents`.
-- 2. Make the bucket public or add a policy allowing select/insert/update/delete for authenticated/anon roles if auth is disabled.
-- ========================================================
