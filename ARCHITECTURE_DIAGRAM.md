# My Work Module - Architecture Diagram

## System Architecture Overview

```
┌────────────────────────────────────────────────────────────────────────┐
│                        BRICKBOOK APPLICATION                           │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │                     NEXT.JS 16.1 (App Router)                   │ │
│  │                                                                  │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │               AUTHENTICATION & LAYOUT                      │ │ │
│  │  │  - AuthProvider (JWT tokens in httpOnly cookies)          │ │ │
│  │  │  - MobileNav (Fixed sidebar on desktop, header on mobile) │ │ │
│  │  │  - ProfileMenu (User menu + logout)                       │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  │                                                                  │ │
│  │  ┌────────────────────────────────────────────────────────────┐ │ │
│  │  │                  PAGES (All Client Components)             │ │ │
│  │  │                                                            │ │ │
│  │  │  Dashboard (/)                                            │ │ │
│  │  │  ├─ My Work Stats Card Section (NEW)                     │ │ │
│  │  │  │  ├─ Total Tasks (fetches from API)                    │ │ │
│  │  │  │  ├─ Completed Count                                   │ │ │
│  │  │  │  ├─ Pending Count                                     │ │ │
│  │  │  │  └─ Overdue Count                                     │ │ │
│  │  │  ├─ Financial Summary                                    │ │ │
│  │  │  ├─ Accounts List                                        │ │ │
│  │  │  └─ Transaction Details                                 │ │ │
│  │  │                                                           │ │ │
│  │  │  My Work (/my-work)                                      │ │ │
│  │  │  ├─ Main Layout (Navigation Tabs)                        │ │ │
│  │  │  │  ├─ ➕ Create Entry                                   │ │ │
│  │  │  │  ├─ ✓ My Tasks                                        │ │ │
│  │  │  │  └─ 🔔 Reminders                                      │ │ │
│  │  │  │  (📊 Dashboard tab REMOVED)                           │ │ │
│  │  │  │                                                        │ │ │
│  │  │  ├─ Create Entry (/my-work/create) - UPDATED             │ │ │
│  │  │  │  ├─ Type Selector (TASK, REMINDER, MEMO)             │ │ │
│  │  │  │  ├─ Account Dropdown (NEW)                            │ │ │
│  │  │  │  │  └─ Fetches from /api/accounts                    │ │ │
│  │  │  │  ├─ Title Input                                       │ │ │
│  │  │  │  ├─ Description/Content Input                         │ │ │
│  │  │  │  ├─ Priority (for TASK)                               │ │ │
│  │  │  │  ├─ Due Date (for TASK)                               │ │ │
│  │  │  │  └─ Submit → Redirect to /my-work/tasks              │ │ │
│  │  │  │                                                        │ │ │
│  │  │  ├─ My Tasks (/my-work/tasks) - REWRITTEN                │ │ │
│  │  │  │  ├─ Fetches Tasks + Memos (Parallel)                 │ │ │
│  │  │  │  │  ├─ GET /api/my-work/tasks                        │ │ │
│  │  │  │  │  └─ GET /api/my-work/memos                        │ │ │
│  │  │  │  ├─ Merged List (Sorted by createdAt)                │ │ │
│  │  │  │  │  ├─ Tasks (Blue ✓ TASK badge)                     │ │ │
│  │  │  │  │  │  ├─ Shows: Priority, Due Date, Account         │ │ │
│  │  │  │  │  │  └─ Status: OPEN, IN_PROGRESS, COMPLETED       │ │ │
│  │  │  │  │  └─ Memos (Purple 📝 MEMO badge)                   │ │ │
│  │  │  │  │     ├─ Shows: Creation Date                        │ │ │
│  │  │  │  │     └─ Status: OPEN, COMPLETED                    │ │ │
│  │  │  │  ├─ Filter Tabs (MY, ALL, COMPLETED, OVERDUE)        │ │ │
│  │  │  │  ├─ Pagination (Handles both types)                  │ │ │
│  │  │  │  └─ Checkbox Toggle (Mark Complete/Incomplete)       │ │ │
│  │  │  │                                                        │ │ │
│  │  │  └─ Reminders (/my-work/reminders)                       │ │ │
│  │  │     └─ [Existing functionality]                          │ │ │
│  │  └────────────────────────────────────────────────────────────┘ │ │
│  │                                                                  │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌─────────────────────────────────────────────────────┐
        │             API ROUTES (/api)                       │
        ├─────────────────────────────────────────────────────┤
        │                                                     │
        │  GET/POST /api/accounts                            │
        │  ├─ Fetches account list                           │
        │  └─ Used in Create Entry form                      │
        │                                                     │
        │  GET/POST/PUT /api/my-work/tasks                   │
        │  ├─ Create new tasks (with accountId)             │
        │  ├─ Fetch tasks (with pagination)                 │
        │  ├─ Update status/details                          │
        │  └─ Payload: { title, description,                │
        │              accountId, scope: 'PROJECT',         │
        │              priority, dueAt }                    │
        │                                                     │
        │  GET/POST/PUT /api/my-work/memos                   │
        │  ├─ Create new memos (no accountId)               │
        │  ├─ Fetch memos (with pagination)                 │
        │  ├─ Update status                                  │
        │  └─ Payload: { title, content,                    │
        │              status }                             │
        │                                                     │
        │  GET /api/accounts/summary                         │
        │  └─ Financial stats for Dashboard                 │
        │                                                     │
        └─────────────────────────────────────────────────────┘
                                  │
                                  ▼
        ┌─────────────────────────────────────────────────────┐
        │          PRISMA ORM + POSTGRESQL                    │
        ├─────────────────────────────────────────────────────┤
        │                                                     │
        │  Tables:                                            │
        │  ├─ Account                                         │
        │  │  ├─ id (PK)                                      │
        │  │  ├─ name                                         │
        │  │  ├─ type                                         │
        │  │  ├─ budget, totalSpent, totalReceived           │
        │  │  └─ balance, projectStatus                      │
        │  │                                                  │
        │  ├─ ProjectTask (MY WORK TASK)                      │
        │  │  ├─ id (PK)                                      │
        │  │  ├─ title, description                           │
        │  │  ├─ priority (HIGH, MEDIUM, LOW)                │
        │  │  ├─ status (OPEN, IN_PROGRESS, COMPLETED)       │
        │  │  ├─ dueAt (timestamp)                            │
        │  │  ├─ scope (PROJECT, PERSONAL)                   │
        │  │  ├─ accountId (FK → Account)  ◄─ NEW            │
        │  │  ├─ userId (FK → User)                          │
        │  │  ├─ createdAt, updatedAt                         │
        │  │  └─ deletedAt (soft delete)                     │
        │  │                                                  │
        │  └─ Memo (MY WORK MEMO)                             │
        │     ├─ id (PK)                                      │
        │     ├─ title, content                               │
        │     ├─ status (OPEN, COMPLETED)                    │
        │     ├─ userId (FK → User)                          │
        │     ├─ createdAt, updatedAt                         │
        │     └─ deletedAt (soft delete)                     │
        │                                                     │
        └─────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
Layout (app/layout.tsx)
└─ AuthProvider
   └─ App Routes
      │
      ├─ Dashboard (/)
      │  ├─ MobileNav
      │  ├─ ProfileMenu
      │  └─ My Work Stats Section
      │     ├─ Total Card
      │     ├─ Completed Card
      │     ├─ Pending Card
      │     └─ Overdue Card
      │
      ├─ My Work Main (/my-work)
      │  ├─ MobileNav
      │  ├─ ProfileMenu
      │  └─ Navigation Tabs
      │     ├─ Create Entry
      │     ├─ My Tasks
      │     └─ Reminders
      │
      ├─ Create Entry (/my-work/create)
      │  ├─ MobileNav
      │  ├─ ProfileMenu
      │  └─ Form
      │     ├─ Type Radio Selector
      │     ├─ Account Dropdown (conditional)
      │     ├─ Title Input
      │     ├─ Description Input
      │     ├─ Priority Selector (conditional)
      │     ├─ Due Date Picker (conditional)
      │     └─ Submit Button
      │
      └─ My Tasks (/my-work/tasks)
         ├─ MobileNav
         ├─ ProfileMenu
         ├─ Filter Tabs
         └─ Items List
            ├─ Task Item
            │  ├─ Checkbox
            │  ├─ ✓ TASK Badge (Blue)
            │  ├─ Title
            │  ├─ Description
            │  ├─ Priority Badge
            │  ├─ Due Date
            │  ├─ Account Scope
            │  └─ Status Badge
            │
            └─ Memo Item
               ├─ Checkbox
               ├─ 📝 MEMO Badge (Purple)
               ├─ Title
               ├─ Content
               ├─ Creation Date
               └─ Status Badge
```

## Data Flow Diagram

### Create Task Flow
```
User Form Submission
        │
        ▼
Validate Form Data
        │
        ├─ Type: TASK
        │
        ├─ Account ID: selected value
        │
        ├─ Other fields: title, description, priority, dueAt
        │
        ▼
Build API Payload
        │
        ├─ title: string
        ├─ description: string
        ├─ accountId: number    ◄─ From dropdown
        ├─ scope: 'PROJECT'     ◄─ Auto-set
        ├─ priority: string
        ├─ dueAt: timestamp
        └─ userId: from auth
        │
        ▼
POST /api/my-work/tasks
        │
        ▼
Database Insert (ProjectTask)
        │
        ├─ All fields stored
        └─ accountId linked to Account
        │
        ▼
API Response (Success)
        │
        ▼
Redirect to /my-work/tasks
        │
        ▼
New task renders in list with:
        ├─ Blue ✓ TASK badge
        ├─ Account name displayed
        ├─ Priority shown
        └─ Due date shown
```

### View Tasks & Memos Flow
```
My Tasks Page Load
        │
        ├─ Parallel API Calls
        │  │
        │  ├─► GET /api/my-work/tasks?page=1&limit=10
        │  │   └─ Fetches 10 tasks
        │  │       └─ Returns: { data: [...], pagination: {...} }
        │  │
        │  └─► GET /api/my-work/memos?page=1&limit=10
        │      └─ Fetches 10 memos
        │          └─ Returns: { data: [...], pagination: {...} }
        │
        ▼
Merge Results
        │
        ├─ Add itemType: 'TASK' to each task
        ├─ Add itemType: 'MEMO' to each memo
        └─ Combine into single array
        │
        ▼
Sort by createdAt (Newest First)
        │
        ├─ Most recent items appear first
        └─ Mix of tasks and memos interleaved
        │
        ▼
Render List
        │
        ├─ For each item:
        │  │
        │  ├─ Show Type Badge
        │  │  ├─ TASK → Blue ✓ TASK
        │  │  └─ MEMO → Purple 📝 MEMO
        │  │
        │  ├─ Show Title
        │  │
        │  ├─ Show Details
        │  │  ├─ If TASK: Priority, Due Date, Account
        │  │  └─ If MEMO: Creation Date
        │  │
        │  └─ Show Status Badge
        │
        ▼
User Actions
        │
        ├─ Check/Uncheck to toggle status
        │  └─ PUT /api/my-work/tasks/{id} or /api/my-work/memos/{id}
        │
        ├─ Filter by view (MY, ALL, COMPLETED, OVERDUE)
        │  └─ Refetch with appropriate query params
        │
        └─ Navigate pages
           └─ Refetch with page parameter
```

### Dashboard Stats Flow
```
Dashboard Page Load
        │
        ▼
Fetch My Work Stats
        │
        └─► GET /api/my-work/tasks?limit=100
            │
            ▼
            Returns all tasks
            │
            ├─ Each task has:
            │  ├─ id
            │  ├─ title
            │  ├─ priority
            │  ├─ status
            │  ├─ dueAt
            │  └─ scope
            │
            ▼
            Calculate Statistics
            │
            ├─ Total = tasks.length
            │
            ├─ Completed = tasks.filter(t => t.status === 'COMPLETED').length
            │
            ├─ Pending = Total - Completed
            │
            └─ Overdue = tasks.filter(t => 
                        t.priority === 'HIGH' && 
                        new Date(t.dueAt) < new Date()
                        ).length
            │
            ▼
            Update State
            │
            ├─ myWorkStats.total = Total
            ├─ myWorkStats.completed = Completed
            ├─ myWorkStats.pending = Pending
            └─ myWorkStats.overdue = Overdue
            │
            ▼
            Render 4-Card Grid
            │
            ├─ Card 1: Total Tasks (Blue)
            ├─ Card 2: Completed (Green)
            ├─ Card 3: Pending (Yellow)
            └─ Card 4: Overdue (Red)
            │
            ▼
            "+ New Task" Link
            │
            └─► Navigate to /my-work/create
```

## Type System Architecture

```
WorkItem Union Type (Discriminated Union)
    │
    ├─► Task
    │   ├─ id: number
    │   ├─ title: string
    │   ├─ description: string
    │   ├─ priority: 'HIGH' | 'MEDIUM' | 'LOW'
    │   ├─ status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE'
    │   ├─ dueAt: string (ISO timestamp)
    │   ├─ scope: 'PROJECT' | 'PERSONAL'
    │   ├─ createdAt: string (ISO timestamp)
    │   └─ itemType: 'TASK' ◄─ Discriminator
    │
    └─► Memo
        ├─ id: number
        ├─ title: string
        ├─ content: string
        ├─ status: 'OPEN' | 'COMPLETED'
        ├─ createdAt: string (ISO timestamp)
        └─ itemType: 'MEMO' ◄─ Discriminator

Type Narrowing in Rendering:
    if (item.itemType === 'TASK') {
        // item is Task, can access: description, priority, dueAt, scope
    } else if (item.itemType === 'MEMO') {
        // item is Memo, can access: content
    }
```

## State Management Pattern

```
My Tasks Page State:
├─ items: WorkItem[] (Tasks + Memos merged)
├─ loading: boolean
├─ error: string
├─ view: 'MY' | 'ALL' | 'COMPLETED' | 'OVERDUE'
├─ currentPage: number
└─ totalPages: number

Dashboard State:
├─ myWorkStats: { total, completed, pending, overdue }
├─ myWorkLoading: boolean
└─ myWorkStats updates via useEffect on mount

Create Entry State:
├─ formData: { itemType, accountId, title, description, priority, dueAt }
├─ accounts: Account[]
├─ accountsLoading: boolean
├─ message: string
└─ submitting: boolean
```

## API Contract Summary

### Tasks Endpoint
```
GET /api/my-work/tasks?page=1&limit=10&view=MY&sortBy=&sortOrder=
Response: {
  data: [{
    id: number,
    title: string,
    description: string,
    priority: 'HIGH' | 'MEDIUM' | 'LOW',
    status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE',
    dueAt: string,
    scope: 'PROJECT' | 'PERSONAL',
    accountId: number,
    createdAt: string
  }],
  pagination: { page, limit, total, totalPages }
}

POST /api/my-work/tasks
Request: {
  title: string,
  description: string,
  priority: 'HIGH' | 'MEDIUM' | 'LOW',
  dueAt: string,
  accountId: number,
  scope: 'PROJECT'
}
Response: { data: { id, ...allFields }, pagination: null }

PUT /api/my-work/tasks/:id
Request: { status: string }
Response: { data: { id, ...allFields } }
```

### Memos Endpoint
```
GET /api/my-work/memos?page=1&limit=10&view=MY
Response: {
  data: [{
    id: number,
    title: string,
    content: string,
    status: 'OPEN' | 'COMPLETED',
    createdAt: string
  }],
  pagination: { page, limit, total, totalPages }
}

POST /api/my-work/memos
Request: {
  title: string,
  content: string,
  status: 'OPEN'
}
Response: { data: { id, ...allFields }, pagination: null }

PUT /api/my-work/memos/:id
Request: { status: string }
Response: { data: { id, ...allFields } }
```

### Accounts Endpoint
```
GET /api/accounts
Response: {
  data: [{
    id: number,
    name: string,
    type: string,
    budget: number,
    totalSpent: number,
    totalReceived: number,
    balance: number,
    projectStatus: string
  }],
  pagination: { ... }
}
```

---

**Architecture Version**: 1.0
**Last Updated**: 2024
**Status**: Implementation Complete
