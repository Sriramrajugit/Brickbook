# My Work Module - File Structure & Complete Code

## DIRECTORY STRUCTURE TO CREATE:
```
app/
├── api/
│   └── my-work/
│       ├── memos/
│       │   └── [id]/
│       │       └── route.ts
│       ├── tasks/
│       │   └── [id]/
│       │       ├── route.ts
│       │       ├── status/
│       │       │   └── route.ts
│       │       └── assign/
│       │           └── route.ts
│       ├── reminders/
│       │   └── [id]/
│       │       ├── complete/
│       │       │   └── route.ts
│       │       └── snooze/
│       │           └── route.ts
│       └── dashboard/
│           └── weekly/
│               └── route.ts
│   └── notifications/
│       ├── route.ts
│       └── [id]/
│           └── read/
│               └── route.ts
├── (authenticated)/
│   └── my-work/
│       ├── page.tsx
│       ├── dashboard/
│       │   └── page.tsx
│       ├── create/
│       │   └── page.tsx
│       ├── tasks/
│       │   └── page.tsx
│       ├── assigned/
│       │   └── page.tsx
│       ├── reminders/
│       │   └── page.tsx
│       └── notes/
│           └── page.tsx
└── components/
    ├── MyWorkForm.tsx
    ├── TaskCard.tsx
    └── ReminderCard.tsx
```

## API ROUTES COMPLETE CODE

---

### 1. app/api/my-work/tasks/route.ts
GET /api/my-work/tasks (with view: MY/ASSIGNED/ALL)
POST /api/my-work/tasks (create task)

---

### 2. app/api/my-work/tasks/[id]/route.ts
GET /api/my-work/tasks/[id]

---

### 3. app/api/my-work/tasks/[id]/status/route.ts
PATCH /api/my-work/tasks/[id]/status (update task status)

---

### 4. app/api/my-work/tasks/[id]/assign/route.ts
PATCH /api/my-work/tasks/[id]/assign (reassign task)

---

### 5. app/api/my-work/memos/[id]/route.ts
GET/PUT/DELETE /api/my-work/memos/[id]

---

### 6. app/api/my-work/reminders/route.ts
GET /api/my-work/reminders
POST /api/my-work/reminders (create reminder)

---

### 7. app/api/my-work/reminders/[id]/complete/route.ts
PATCH /api/my-work/reminders/[id]/complete

---

### 8. app/api/my-work/reminders/[id]/snooze/route.ts
PATCH /api/my-work/reminders/[id]/snooze

---

### 9. app/api/my-work/dashboard/weekly/route.ts
GET /api/my-work/dashboard/weekly

---

### 10. app/api/notifications/route.ts
GET /api/notifications

---

### 11. app/api/notifications/[id]/read/route.ts
PATCH /api/notifications/[id]/read

---

## FRONTEND PAGES COMPLETE CODE

---

### 1. app/(authenticated)/my-work/page.tsx
Main layout and navigation

---

### 2. app/(authenticated)/my-work/dashboard/page.tsx
Weekly dashboard

---

### 3. app/(authenticated)/my-work/create/page.tsx
Create memo/task/reminder form

---

### 4. app/(authenticated)/my-work/tasks/page.tsx
My tasks list

---

### 5. app/(authenticated)/my-work/assigned/page.tsx
Assigned tasks (Manager view)

---

### 6. app/(authenticated)/my-work/reminders/page.tsx
Reminders list

---

### 7. app/(authenticated)/my-work/notes/page.tsx
Notes/memos list

---

## COMPONENTS

---

### 1. app/components/MyWorkForm.tsx
Reusable form component

---

### 2. app/components/TaskCard.tsx
Task display component

---

### 3. app/components/ReminderCard.tsx
Reminder display component
