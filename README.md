# Personal Job Application Tracker (TrackerJob)

A modern, responsive, personal **Job Application Tracker** web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase (PostgreSQL)**, accented with a subtle cyberpunk neon aesthetic.

---

## 🌟 Key Features

* **Dashboard Overview:** Displays application stats (Total, Active, Interviews, Offers, Accepted, Rejected, Expired), metrics (weekly/monthly count, response rate, interview rate), source distribution visualizer, upcoming interviews, and recent applications.
* **Multi-Step Application Management:** Intuitive sectioned form (Job Info, Application Status & Dates, Compensation, Contact, Notes) for creating and editing applications.
* **Application Detail View:** Tabbed detail view (Overview, Timeline History, Scheduled Interviews, Uploaded Documents, Notes).
* **Kanban Pipeline:** Interactive drag-and-drop workflow across 11 application statuses. Dragging cards automatically logs timeline events, triggers toast notifications, and updates statistics.
* **Recruitment Calendar:** Visual calendar displaying scheduled interviews, technical test deadlines, and application deadlines.
* **Global Documents Vault & In-App Viewer:** Upload and manage PDFs, Cover Letters, Portfolios, and Certificates grouped by application. Documents can be previewed directly inside an in-app popup viewer modal before downloading.
* **Notifications System:** Unread notification badges, alert logs, and `NotificationService` abstraction for optional WhatsApp webhook delivery.
* **Expired Applications:** Handles expired applications explicitly separate from rejection.
* **Dual Persistence Layer:** Connects to **Supabase** when environment credentials are setup, and seamlessly falls back to a standalone browser storage adapter for instant local execution out of the box.

---

## 🚀 Getting Started

### 1. Prerequisites

* **Node.js**: v18 or higher
* **npm** or **pnpm** or **bun**

### 2. Installation

Clone the repository and install dependencies:

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Supabase PostgreSQL Integration Guide

To connect the application to your own Supabase project:

1. **Create a Supabase Project** at [https://supabase.com](https://supabase.com).
2. Go to **Project Settings -> API** and copy your `URL` and `anon` public key.
3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

4. Run the SQL Migration Script:
   Open the Supabase SQL Editor and execute the code contained in `schema.sql`.

5. Configure Supabase Storage Bucket:
   - In Supabase Dashboard, navigate to **Storage**.
   - Create a new bucket named `job-documents` with public access enabled.

---

## 📁 Project Architecture

```text
├── app/
│   ├── page.tsx (Dashboard)
│   ├── applications/ (Applications List & Detail page [id])
│   ├── pipeline/ (Kanban Board)
│   ├── calendar/ (Recruitment Calendar)
│   ├── documents/ (Global Documents Vault)
│   ├── notifications/ (Notification Center)
│   └── settings/ (App & WhatsApp Settings)
├── components/
│   ├── applications/ (Add/Edit Application Form Modal)
│   ├── documents/ (In-App Document Viewer Modal Popup)
│   └── layout/ (Sidebar, Mobile Nav, Layout Wrapper)
├── context/
│   └── AppContext.tsx (Global Theme, Modal & State Provider)
├── lib/
│   ├── notifications/ (NotificationService Abstraction)
│   ├── storage/ (Local & Supabase Storage Adapter & Initial Data)
│   └── supabase/ (Supabase Client Setup)
├── types/
│   └── index.ts (TypeScript Interfaces)
└── schema.sql (Supabase PostgreSQL DDL Schema)
```
