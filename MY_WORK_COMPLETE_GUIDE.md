# My Work Module - Complete File Structure & Implementation Guide

## Overview
This document provides the complete file structure, paths, and code for the My Work (Memo & Tasks) module for the BrickBook ledger application.

---

## FILE STRUCTURE

```
📁 app/
├── 📁 api/
│   ├── 📁 my-work/
│   │   ├── 📁 memos/
│   │   │   └── 📁 [id]/
│   │   │       └── route.ts ..................... GET/PUT/DELETE memo
│   │   ├── 📁 tasks/
│   │   │   ├── route.ts ......................... GET/POST tasks
│   │   │   └── 📁 [id]/
│   │   │       ├── route.ts ..................... GET single task
│   │   │       ├── 📁 status/
│   │   │       │   └── route.ts ................ PATCH update status
│   │   │       └── 📁 assign/
│   │   │           └── route.ts ................ PATCH reassign task
│   │   ├── 📁 reminders/
│   │   │   ├── route.ts ......................... GET/POST reminders
│   │   │   └── 📁 [id]/
│   │   │       ├── 📁 complete/
│   │   │       │   └── route.ts ................ PATCH complete reminder
│   │   │       └── 📁 snooze/
│   │   │           └── route.ts ................ PATCH snooze reminder
│   │   └── 📁 dashboard/
│   │       └── 📁 weekly/
│   │           └── route.ts ..................... GET weekly metrics
│   └── 📁 notifications/
│       ├── route.ts ............................. GET notifications
│       └── 📁 [id]/
│           └── 📁 read/
│               └── route.ts ..................... PATCH mark as read
│
├── 📁 (authenticated)/
│   └── 📁 my-work/
│       ├── page.tsx ............................ Main layout & navigation
│       ├── 📁 dashboard/
│       │   └── page.tsx ........................ Weekly dashboard
│       ├── 📁 create/
│       │   └── page.tsx ........................ Create form (task/memo/reminder)
│       ├── 📁 tasks/
│       │   └── page.tsx ........................ My tasks list
│       ├── 📁 assigned/
│       │   └── page.tsx ........................ Assigned tasks (Manager view)
│       ├── 📁 reminders/
│       │   └── page.tsx ........................ Reminders list
│       └── 📁 notes/
│           └── page.tsx ........................ Notes/memos list
│
└── 📁 components/
    ├── MyWorkForm.tsx ......................... Reusable form component
    ├── TaskCard.tsx ........................... Task display component
    └── ReminderCard.tsx ....................... Reminder display component
```

---

## API ENDPOINTS SPECIFICATION

### Tasks API

#### `GET /api/my-work/tasks`
**Query Parameters:**
- `view` (MY|ASSIGNED|ALL) - Filter view
- `page` (number) - Pagination page
- `limit` (number) - Items per page (max 100)
- `status` (optional) - Filter by status
- `priority` (optional) - Filter by priority

**Response:**
```json
{
  "data": [Task objects],
  "pagination": { "page": 1, "limit": 20, "total": 50, "totalPages": 3 }
}
```

#### `POST /api/my-work/tasks`
**Body:**
```json
{
  "title": "string",
  "description": "string",
  "priority": "LOW|MEDIUM|HIGH|URGENT",
  "dueDate": "ISO date",
  "assigneeId": "user id",
  "tags": ["tag1", "tag2"]
}
```

#### `GET /api/my-work/tasks/[id]`
Returns single task with relations

#### `PATCH /api/my-work/tasks/[id]/status`
**Body:**
```json
{
  "status": "OPEN|IN_PROGRESS|COMPLETED|CANCELLED"
}
```

#### `PATCH /api/my-work/tasks/[id]/assign`
**Body:**
```json
{
  "assigneeId": "user id"
}
```
**Permission:** Only OWNER/SITE_MANAGER

---

### Memos API

#### `GET /api/my-work/memos/[id]`
Retrieve single memo

#### `PUT /api/my-work/memos/[id]`
**Body:**
```json
{
  "title": "string",
  "content": "string",
  "category": "string"
}
```
**Permission:** Only OWNER/SITE_MANAGER

#### `DELETE /api/my-work/memos/[id]`
**Permission:** Only OWNER/SITE_MANAGER

---

### Reminders API

#### `GET /api/my-work/reminders`
**Query Parameters:**
- `page` (number)
- `limit` (number)
- `status` (optional) - ACTIVE|COMPLETED|SNOOZED

#### `POST /api/my-work/reminders`
**Body:**
```json
{
  "title": "string",
  "description": "string",
  "reminderTime": "ISO datetime",
  "type": "ONCE|DAILY|WEEKLY",
  "relatedTaskId": "task id"
}
```

#### `PATCH /api/my-work/reminders/[id]/complete`
Marks reminder as completed

#### `PATCH /api/my-work/reminders/[id]/snooze`
**Body:**
```json
{
  "snoozeMinutes": 15
}
```

---

### Dashboard API

#### `GET /api/my-work/dashboard/weekly`
Returns weekly metrics and recent tasks

**Response:**
```json
{
  "data": {
    "metrics": {
      "tasksCreated": 10,
      "tasksAssigned": 5,
      "tasksCompleted": 3,
      "activeTasks": 7,
      "overdueTasks": 2,
      "activeReminders": 4
    },
    "recentTasks": [Task objects]
  }
}
```

---

### Notifications API

#### `GET /api/notifications`
**Query Parameters:**
- `page` (number)
- `limit` (number)
- `unreadOnly` (boolean)

**Response includes:**
- `data`: Array of notifications
- `pagination`: Pagination info
- `unreadCount`: Count of unread notifications

#### `PATCH /api/notifications/[id]/read`
Marks notification as read

---

## FRONTEND PAGES

### `/my-work` (Main Page)
- Navigation grid to dashboard, tasks, reminders, notes
- Quick stats overview
- Create button linking to form

### `/my-work/dashboard`
- Weekly metrics cards
- Recent tasks assigned to user
- Task status overview

### `/my-work/create`
- Tab-based form for TASK | MEMO | REMINDER
- Dynamic fields based on selected type
- Form submission and redirect

### `/my-work/tasks`
- List of tasks created by user (view: MY)
- Filter by status and priority
- Pagination support
- Task cards with status selector

### `/my-work/assigned`
- List of all company tasks (view: ALL)
- Visible to OWNER/SITE_MANAGER only
- Filter and pagination
- Shows assignee for each task

### `/my-work/reminders`
- List of active reminders
- Filter by status
- Complete/Snooze actions on each reminder
- Reminder cards with time display

### `/my-work/notes`
- Two-column layout: memo list (left) and detail (right)
- Filter by category
- Delete functionality
- Displays memo metadata

---

## COMPONENTS

### TaskCard.tsx
Displays a single task with:
- Title and description
- Status badge and priority indicator
- Due date with overdue warning
- Status selector dropdown
- Creator info

### ReminderCard.tsx
Displays a single reminder with:
- Title and description
- Status badge
- Reminder time (formatted)
- Complete and Snooze buttons
- Related task link (if any)

### MyWorkForm.tsx
Reusable form component with:
- Title and description fields
- Dynamic fields based on type
- Priority selection (for tasks)
- Due date picker (for tasks)
- Reminder time picker (for reminders)
- Category dropdown (for memos)
- Submit and cancel buttons

---

## KEY FEATURES

### Authentication & Authorization
- All routes require authentication via `getCurrentUser()`
- Tenant isolation using `user.companyId`
- Permission checks for OWNER/SITE_MANAGER operations
- User-specific data filtering

### Input Validation
- Title validation (required, max length)
- Status enum validation
- Pagination bounds checking
- Assignee existence verification
- Reminder time validation

### Error Handling
- Standard error response format: `{ error: 'message' }`
- HTTP status codes: 400 (validation), 401 (auth), 403 (permission), 404 (not found), 500 (server)
- Try/catch blocks in all handlers
- User-friendly error messages

### Data Management
- Pagination with configurable limits
- Filtering and sorting
- Include relations for data consistency
- Timestamps (createdAt, updatedAt, completedAt, readAt)
- Soft delete patterns (status field)

### Frontend Patterns
- State management with useState/useEffect
- Loading states and error display
- Pagination controls
- Real-time updates via onUpdate callbacks
- Mobile-responsive design with Tailwind CSS
- Filter persistence within session

---

## TYPESCRIPT INTERFACES

### Task
```typescript
{
  id: string;
  title: string;
  description: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate: string | null;
  createdById: string;
  assigneeId: string | null;
  companyId: string;
  tags: string[];
  createdAt: string;
  completedAt: string | null;
  createdBy: { id: string; name: string };
  assignee: { id: string; name: string } | null;
}
```

### Memo
```typescript
{
  id: string;
  title: string;
  content: string | null;
  category: string | null;
  companyId: string;
  createdById: string;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string };
  updatedBy: { id: string; name: string } | null;
}
```

### Reminder
```typescript
{
  id: string;
  title: string;
  description: string | null;
  reminderTime: string;
  type: 'ONCE' | 'DAILY' | 'WEEKLY';
  status: 'ACTIVE' | 'COMPLETED' | 'SNOOZED';
  userId: string;
  companyId: string;
  relatedTaskId: string | null;
  createdAt: string;
  completedAt: string | null;
  relatedTask: { id: string; title: string } | null;
}
```

### Notification
```typescript
{
  id: string;
  title: string;
  message: string;
  userId: string;
  companyId: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
}
```

---

## PRISMA SCHEMA ADDITIONS

Add these models to `prisma/schema.prisma`:

```prisma
model Task {
  id            String   @id @default(cuid())
  title         String   @db.VarChar(255)
  description   String?
  status        String   @default("OPEN")
  priority      String   @default("MEDIUM")
  dueDate       DateTime?
  createdById   String
  assigneeId    String?
  companyId     String
  tags          String[]
  createdAt     DateTime @default(now())
  completedAt   DateTime?
  
  createdBy     User     @relation("TasksCreated", fields: [createdById], references: [id])
  assignee      User?    @relation("TasksAssigned", fields: [assigneeId], references: [id])
  company       Account  @relation(fields: [companyId], references: [id])
  reminders     Reminder[]
  
  @@index([companyId])
  @@index([createdById])
  @@index([assigneeId])
}

model Memo {
  id            String   @id @default(cuid())
  title         String   @db.VarChar(255)
  content       String?  @db.Text
  category      String?
  companyId     String
  createdById   String
  updatedById   String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  createdBy     User     @relation("MemosCreated", fields: [createdById], references: [id])
  updatedBy     User?    @relation("MemosUpdated", fields: [updatedById], references: [id])
  company       Account  @relation(fields: [companyId], references: [id])
  
  @@index([companyId])
  @@index([createdById])
}

model Reminder {
  id            String   @id @default(cuid())
  title         String   @db.VarChar(255)
  description   String?
  reminderTime  DateTime
  type          String   @default("ONCE")
  status        String   @default("ACTIVE")
  userId        String
  companyId     String
  relatedTaskId String?
  createdAt     DateTime @default(now())
  completedAt   DateTime?
  
  user          User     @relation(fields: [userId], references: [id])
  company       Account  @relation(fields: [companyId], references: [id])
  relatedTask   Task?    @relation(fields: [relatedTaskId], references: [id])
  
  @@index([companyId])
  @@index([userId])
  @@index([relatedTaskId])
}

model Notification {
  id            String   @id @default(cuid())
  title         String
  message       String
  userId        String
  companyId     String
  type          String
  isRead        Boolean  @default(false)
  createdAt     DateTime @default(now())
  readAt        DateTime?
  
  user          User     @relation(fields: [userId], references: [id])
  company       Account  @relation(fields: [companyId], references: [id])
  
  @@index([companyId])
  @@index([userId])
}
```

---

## IMPLEMENTATION STEPS

1. **Create directory structure** as shown above
2. **Add Prisma models** to schema.prisma
3. **Run migrations**: `npx prisma migrate dev --name add_mywork_models`
4. **Copy API route files** to respective directories
5. **Copy frontend page files** to respective directories
6. **Copy component files** to app/components/
7. **Add navigation links** in app/components/Navigation.tsx
8. **Test API endpoints** using Postman/curl
9. **Test frontend pages** in browser
10. **Add permission checks** for OWNER/SITE_MANAGER features

---

## TESTING CHECKLIST

- [ ] API: Create task
- [ ] API: List tasks with filtering
- [ ] API: Update task status
- [ ] API: Assign task (manager only)
- [ ] API: Create memo
- [ ] API: Update memo (manager only)
- [ ] API: Delete memo (manager only)
- [ ] API: Create reminder
- [ ] API: Complete reminder
- [ ] API: Snooze reminder
- [ ] API: Get dashboard metrics
- [ ] API: List notifications
- [ ] Frontend: Navigate to my-work pages
- [ ] Frontend: Create task/memo/reminder
- [ ] Frontend: Filter and paginate
- [ ] Frontend: Update task status
- [ ] Frontend: Access control (manager features)
- [ ] Frontend: Mobile responsive design
- [ ] Auth: Verify tenant isolation
- [ ] Auth: Verify permission checks

---

## FILE CONTENT MAPPING

The code has been split into these files for review:
- **API_ROUTES_PART1.ts** → app/api/my-work/tasks/route.ts
- **API_ROUTES_PART2.ts** → app/api/my-work/tasks/[id]/route.ts
- **API_ROUTES_PART3.ts** → app/api/my-work/tasks/[id]/status/route.ts
- **API_ROUTES_PART4.ts** → app/api/my-work/tasks/[id]/assign/route.ts
- **API_ROUTES_PART5.ts** → app/api/my-work/reminders/route.ts
- **API_ROUTES_PART6.ts** → app/api/my-work/reminders/[id]/complete/route.ts
- **API_ROUTES_PART7.ts** → app/api/my-work/reminders/[id]/snooze/route.ts
- **API_ROUTES_PART8.ts** → app/api/my-work/dashboard/weekly/route.ts
- **API_ROUTES_PART9.ts** → app/api/notifications/route.ts
- **API_ROUTES_PART10.ts** → app/api/notifications/[id]/read/route.ts
- **FRONTEND_PAGES_PART1.tsx** → app/(authenticated)/my-work/page.tsx
- **FRONTEND_PAGES_PART2.tsx** → app/(authenticated)/my-work/dashboard/page.tsx
- **FRONTEND_PAGES_PART3.tsx** → app/(authenticated)/my-work/create/page.tsx
- **FRONTEND_PAGES_PART4.tsx** → app/(authenticated)/my-work/tasks/page.tsx
- **FRONTEND_PAGES_PART5.tsx** → app/(authenticated)/my-work/assigned/page.tsx
- **FRONTEND_PAGES_PART6.tsx** → app/(authenticated)/my-work/reminders/page.tsx
- **FRONTEND_PAGES_PART7.tsx** → app/(authenticated)/my-work/notes/page.tsx
- **COMPONENT_PART1_TaskCard.tsx** → app/components/TaskCard.tsx
- **COMPONENT_PART2_ReminderCard.tsx** → app/components/ReminderCard.tsx
- **COMPONENT_PART3_MyWorkForm.tsx** → app/components/MyWorkForm.tsx
- **MEMOS_API.ts** → app/api/my-work/memos/[id]/route.ts (from initial guide)

---

## NEXT STEPS

1. Create all required directories in your project
2. Copy code from the generated files to their target locations
3. Update Prisma schema and run migrations
4. Test API endpoints thoroughly
5. Test frontend pages and navigation
6. Add any additional features (notifications, filters, etc.)
7. Deploy to production

---

Generated: $(date)
For: BrickBook Ledger Application
Module: My Work (Memo & Tasks)
