# My Work Module - Implementation Guide

## Overview
This document provides step-by-step instructions to implement the Memo & Tasks module in BrickBook.

## 1. Database Schema (Already Updated)
✅ Prisma schema has been updated with:
- ProjectMemo model
- ProjectTask model
- VoiceSession model
- AppNotification model
- TaskReminderEvent model
- Updated relationships in Company, User, and Site models

## 2. Create Database Tables

**Run these commands in order:**

```bash
cd "C:\My Data\Workspace\Ledger"

# Create the migration
npx prisma migrate dev --name add_mywork_memos_tasks

# This will create these tables:
# - project_memos
# - project_tasks
# - voice_sessions
# - app_notifications
# - task_reminder_events
```

## 3. Create Directory Structure

Create these folders:

```
app/api/my-work/
  ├─ memos/
  │  ├─ route.ts (GET/POST)
  │  └─ [id]/
  │     └─ route.ts (GET/PUT/DELETE)
  ├─ tasks/
  │  ├─ route.ts (GET/POST)
  │  ├─ [id]/
  │  │  ├─ route.ts (GET)
  │  │  ├─ status/
  │  │  │  └─ route.ts (PATCH)
  │  │  └─ assign/
  │  │     └─ route.ts (PATCH)
  ├─ reminders/
  │  ├─ route.ts (GET/POST)
  │  └─ [id]/
  │     ├─ complete/
  │     │  └─ route.ts (PATCH)
  │     └─ snooze/
  │        └─ route.ts (PATCH)
  └─ dashboard/
     └─ weekly/
        └─ route.ts (GET)

app/api/notifications/
  ├─ route.ts (GET)
  └─ [id]/
     └─ read/
        └─ route.ts (PATCH)

app/(authenticated)/my-work/
  ├─ page.tsx (Main layout)
  ├─ dashboard/
  │  └─ page.tsx
  ├─ create/
  │  └─ page.tsx
  ├─ tasks/
  │  └─ page.tsx
  ├─ assigned/
  │  └─ page.tsx
  ├─ reminders/
  │  └─ page.tsx
  └─ notes/
     └─ page.tsx

app/components/
  ├─ MyWorkForm.tsx
  ├─ TaskCard.tsx
  ├─ ReminderCard.tsx
  └─ WeeklyDashboard.tsx
```

## 4. Implementation Order

### Phase 1A: Backend APIs (Core functionality)
1. API Memos (GET/POST/PUT/DELETE)
2. API Tasks (GET/POST/PATCH status/assign)
3. API Reminders (GET/POST/PATCH complete/snooze)
4. API Dashboard (GET weekly summary)
5. API Notifications (GET/PATCH read)

### Phase 1B: Frontend (UI/UX)
1. Create form component (unified entry screen)
2. Main layout page (navigation)
3. Dashboard page (weekly view)
4. Tasks list page (with tabs/filters)
5. Reminders page (upcoming/due/overdue)
6. Notes page (search)

### Phase 2: Integration
1. Add to Navigation.tsx
2. Set up background notification scheduler
3. Add permission checks for Owner/Site Manager

## 5. Permission Model

**Who can do what:**

| Action | Owner | Site Manager | Employee |
|--------|-------|--------------|----------|
| Create personal task | ✅ | ✅ | ✅ |
| Create project task | ✅ | ✅ | ❌ |
| Assign tasks | ✅ | ✅ | ❌ |
| View assigned tasks | ✅ | ✅ | ✅ (own only) |
| Update task status | ✅ | ✅ | ✅ (own only) |
| Delete personal task | ✅ | ✅ | ✅ |
| Delete another's task | ✅ | ❌ | ❌ |

**Backend Validation:**
- ALL permissions checked in API routes (not in frontend)
- Tenant isolation on every query (companyId filter)
- Site access verified for project tasks/memos

## 6. Key Features

### Notes/Memos
- Personal or project-scoped
- Manual text entry or voice input
- Search and date filtering
- Soft delete (deletedAt field)

### Tasks
- Personal or project-scoped
- Status tracking (OPEN → IN_PROGRESS → COMPLETED)
- Priority levels (LOW, NORMAL, HIGH)
- Assignment to employees
- Due date tracking
- Overdue detection

### Reminders
- Stored as tasks with itemType='REMINDER'
- Separate reminder_at timestamp for notification
- Snooze capability (updates reminder_at)
- Mark as Done (sets status=COMPLETED)

### Dashboard
- Weekly view (Monday-Sunday)
- Summary cards: Total, Completed, Pending, Overdue
- Today's tasks list
- Upcoming reminders (next 7 days)
- Recent notes
- Navigate prev/next week

### Notifications
- In-app only (no email/SMS in Phase 1)
- Trigger when reminder becomes due
- Mark as read functionality
- Unread count badge

## 7. API Response Format

**Standard Success Response:**
```json
{
  "data": { /* resource data */ },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

**Standard Error Response:**
```json
{
  "error": "Error message",
  "code": "ERROR_CODE" // optional
}
```

## 8. Environment Setup

No new environment variables needed. Uses existing:
- DATABASE_URL
- JWT_SECRET

## 9. Testing Checklist

After implementation:

- [ ] User can create personal note
- [ ] User can create personal task
- [ ] Manager can create and assign project task
- [ ] Employee can see assigned tasks
- [ ] Task status can be updated
- [ ] Overdue tasks are identified
- [ ] Reminders trigger notifications when due
- [ ] Snooze functionality works
- [ ] Only owned personal records are deletable
- [ ] Multi-tenant isolation verified
- [ ] Permission checks enforced

## 10. Database Migration SQL (Fallback)

If `npx prisma migrate` encounters issues, you can manually run SQL:

```sql
-- Create project_memos table
CREATE TABLE project_memos (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  scope VARCHAR(20) DEFAULT 'PERSONAL',
  site_id INTEGER REFERENCES sites(id),
  title VARCHAR(255),
  memo_text TEXT NOT NULL,
  input_mode VARCHAR(20) DEFAULT 'MANUAL',
  voice_session_id INTEGER,
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  INDEX idx_memos_company (company_id),
  INDEX idx_memos_created (company_id, created_by, created_at),
  INDEX idx_memos_project (company_id, site_id, created_at),
  INDEX idx_memos_scope (company_id, scope)
);

-- Create project_tasks table
CREATE TABLE project_tasks (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  scope VARCHAR(20) DEFAULT 'PERSONAL',
  site_id INTEGER REFERENCES sites(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  item_type VARCHAR(20) DEFAULT 'TASK',
  priority VARCHAR(20) DEFAULT 'NORMAL',
  status VARCHAR(20) DEFAULT 'OPEN',
  due_at TIMESTAMPTZ NOT NULL,
  reminder_at TIMESTAMPTZ,
  assigned_to INTEGER REFERENCES users(id),
  created_by INTEGER NOT NULL REFERENCES users(id),
  source_memo_id INTEGER,
  input_mode VARCHAR(20) DEFAULT 'MANUAL',
  completed_at TIMESTAMPTZ,
  completed_by INTEGER REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  INDEX idx_tasks_assigned (company_id, assigned_to, due_at, status),
  INDEX idx_tasks_created (company_id, created_by, due_at),
  INDEX idx_tasks_project (company_id, site_id, due_at),
  INDEX idx_tasks_reminder (company_id, item_type, reminder_at, status)
);

-- Create voice_sessions table
CREATE TABLE voice_sessions (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_by INTEGER NOT NULL REFERENCES users(id),
  storage_reference TEXT,
  original_language VARCHAR(30),
  raw_transcript TEXT,
  normalized_text TEXT,
  extracted_json JSONB,
  status VARCHAR(20) DEFAULT 'UPLOADED',
  provider VARCHAR(50),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  
  INDEX idx_voice_company (company_id),
  INDEX idx_voice_created (company_id, created_by, created_at),
  INDEX idx_voice_status (status)
);

-- Create app_notifications table
CREATE TABLE app_notifications (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_type VARCHAR(50) NOT NULL,
  reference_type VARCHAR(30) NOT NULL,
  reference_id INTEGER NOT NULL REFERENCES project_tasks(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE (company_id, user_id, reference_type, reference_id, notification_type),
  INDEX idx_notifications_company (company_id),
  INDEX idx_notifications_user (user_id),
  INDEX idx_notifications_read (is_read)
);

-- Create task_reminder_events table
CREATE TABLE task_reminder_events (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  task_id INTEGER NOT NULL REFERENCES project_tasks(id) ON DELETE CASCADE,
  scheduled_at TIMESTAMPTZ NOT NULL,
  event_type VARCHAR(20) NOT NULL,
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  INDEX idx_events_company (company_id),
  INDEX idx_events_task (task_id),
  INDEX idx_events_scheduled (scheduled_at)
);
```

## 11. Next Steps

1. Run database migration
2. Create API routes (copy from MYWORK_API_ROUTES.ts file)
3. Create frontend pages (copy from MYWORK_FRONTEND.tsx file)
4. Add navigation items to Navigation.tsx
5. Set up notification scheduler (see NOTIFICATION_SCHEDULER.ts)
6. Test all workflows
7. Deploy to production

---

**Status:** Ready for implementation
**Estimated Effort:** 60-90 minutes
**Dependencies:** PostgreSQL running, Prisma CLI installed
