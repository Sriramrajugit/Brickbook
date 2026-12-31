# QUICK START - File Copying Instructions

This document provides exact copy-paste instructions for all files.

---

## 🚀 FASTEST WAY TO IMPLEMENT

### Option 1: Using Terminal (Recommended)

1. Navigate to project root:
```bash
cd C:\My Data\Workspace\Ledger
```

2. Create all directories at once:
```bash
mkdir -p "app\api\my-work\memos\[id]"
mkdir -p "app\api\my-work\tasks\[id]\status"
mkdir -p "app\api\my-work\tasks\[id]\assign"
mkdir -p "app\api\my-work\reminders\[id]\complete"
mkdir -p "app\api\my-work\reminders\[id]\snooze"
mkdir -p "app\api\my-work\dashboard\weekly"
mkdir -p "app\api\notifications\[id]\read"
mkdir -p "app\(authenticated)\my-work\dashboard"
mkdir -p "app\(authenticated)\my-work\create"
mkdir -p "app\(authenticated)\my-work\tasks"
mkdir -p "app\(authenticated)\my-work\assigned"
mkdir -p "app\(authenticated)\my-work\reminders"
mkdir -p "app\(authenticated)\my-work\notes"
```

---

## 📂 FILE MAPPING TABLE

| Generated File | Copy Content To |
|---|---|
| `API_ROUTES_PART1.ts` | `app/api/my-work/tasks/route.ts` |
| `API_ROUTES_PART2.ts` | `app/api/my-work/tasks/[id]/route.ts` |
| `API_ROUTES_PART3.ts` | `app/api/my-work/tasks/[id]/status/route.ts` |
| `API_ROUTES_PART4.ts` | `app/api/my-work/tasks/[id]/assign/route.ts` |
| `MEMOS_API_route.ts` | `app/api/my-work/memos/route.ts` |
| (from initial brief) | `app/api/my-work/memos/[id]/route.ts` ⭐ See below |
| `API_ROUTES_PART5.ts` | `app/api/my-work/reminders/route.ts` |
| `API_ROUTES_PART6.ts` | `app/api/my-work/reminders/[id]/complete/route.ts` |
| `API_ROUTES_PART7.ts` | `app/api/my-work/reminders/[id]/snooze/route.ts` |
| `API_ROUTES_PART8.ts` | `app/api/my-work/dashboard/weekly/route.ts` |
| `API_ROUTES_PART9.ts` | `app/api/notifications/route.ts` |
| `API_ROUTES_PART10.ts` | `app/api/notifications/[id]/read/route.ts` |
| `FRONTEND_PAGES_PART1.tsx` | `app/(authenticated)/my-work/page.tsx` |
| `FRONTEND_PAGES_PART2.tsx` | `app/(authenticated)/my-work/dashboard/page.tsx` |
| `FRONTEND_PAGES_PART3.tsx` | `app/(authenticated)/my-work/create/page.tsx` |
| `FRONTEND_PAGES_PART4.tsx` | `app/(authenticated)/my-work/tasks/page.tsx` |
| `FRONTEND_PAGES_PART5.tsx` | `app/(authenticated)/my-work/assigned/page.tsx` |
| `FRONTEND_PAGES_PART6.tsx` | `app/(authenticated)/my-work/reminders/page.tsx` |
| `FRONTEND_PAGES_PART7.tsx` | `app/(authenticated)/my-work/notes/page.tsx` |
| `COMPONENT_PART1_TaskCard.tsx` | `app/components/TaskCard.tsx` |
| `COMPONENT_PART2_ReminderCard.tsx` | `app/components/ReminderCard.tsx` |
| `COMPONENT_PART3_MyWorkForm.tsx` | `app/components/MyWorkForm.tsx` |

---

## ⭐ MISSING MEMO [ID] ROUTE

The initial brief requested a memo [id] route. Here's the content:

**File: `app/api/my-work/memos/[id]/route.ts`**

This was provided at the beginning - it includes:
- GET: Retrieve single memo
- PUT: Update memo (managers only)
- DELETE: Delete memo (managers only)

---

## 🔧 STEP-BY-STEP MANUAL PROCESS

### Step 1: Open Generated Files
1. Open each generated file in your editor
2. Copy the entire content
3. Navigate to target file location
4. Paste content
5. Save file

### Step 2: Order of Implementation (Recommended)
1. Create all directories first
2. Copy API routes (Part 1-10 + Memos)
3. Copy frontend pages (Part 1-7)
4. Copy components (Part 1-3)
5. Update Prisma schema
6. Run migrations

---

## 🗂️ DIRECTORY STRUCTURE VERIFICATION

After creating all directories, your structure should look like:

```
C:\My Data\Workspace\Ledger\
├── app\
│   ├── api\
│   │   ├── my-work\
│   │   │   ├── memos\
│   │   │   │   └── [id]\
│   │   │   │       └── route.ts
│   │   │   ├── tasks\
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]\
│   │   │   │       ├── route.ts
│   │   │   │       ├── status\
│   │   │   │       │   └── route.ts
│   │   │   │       └── assign\
│   │   │   │           └── route.ts
│   │   │   ├── reminders\
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]\
│   │   │   │       ├── complete\
│   │   │   │       │   └── route.ts
│   │   │   │       └── snooze\
│   │   │   │           └── route.ts
│   │   │   └── dashboard\
│   │   │       └── weekly\
│   │   │           └── route.ts
│   │   └── notifications\
│   │       ├── route.ts
│   │       └── [id]\
│   │           └── read\
│   │               └── route.ts
│   │
│   ├── (authenticated)\
│   │   └── my-work\
│   │       ├── page.tsx
│   │       ├── dashboard\
│   │       │   └── page.tsx
│   │       ├── create\
│   │       │   └── page.tsx
│   │       ├── tasks\
│   │       │   └── page.tsx
│   │       ├── assigned\
│   │       │   └── page.tsx
│   │       ├── reminders\
│   │       │   └── page.tsx
│   │       └── notes\
│   │           └── page.tsx
│   │
│   └── components\
│       ├── TaskCard.tsx
│       ├── ReminderCard.tsx
│       └── MyWorkForm.tsx
│
└── prisma\
    └── schema.prisma (UPDATE with new models)
```

---

## 📋 CHECKLIST AFTER COPYING

After copying all files, verify:

- [ ] All 11 API route files copied
- [ ] All 7 frontend page files copied
- [ ] All 3 component files copied
- [ ] Directory structure matches above
- [ ] No files missing
- [ ] All files have correct TypeScript syntax
- [ ] File names match exactly (case-sensitive on Linux)

---

## 🔐 PRISMA SCHEMA UPDATE

Add this to `prisma/schema.prisma`:

```prisma
// Add these relations to User model
model User {
  // ... existing fields ...
  
  tasksCreated    Task[]    @relation("TasksCreated")
  tasksAssigned   Task[]    @relation("TasksAssigned")
  memosCreated    Memo[]    @relation("MemosCreated")
  memosUpdated    Memo[]    @relation("MemosUpdated")
  reminders       Reminder[]
  notifications   Notification[]
}

// Add these relations to Account model
model Account {
  // ... existing fields ...
  
  tasks          Task[]
  memos          Memo[]
  reminders      Reminder[]
  notifications  Notification[]
}

// Add these new models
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

## ▶️ RUNNING MIGRATIONS

After updating schema:

```bash
# Generate Prisma client
npx prisma generate

# Create migration
npx prisma migrate dev --name add_mywork_models

# Verify (optional)
npx prisma db push
```

---

## 🧪 TESTING AFTER IMPLEMENTATION

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to:**
   ```
   http://localhost:3000/my-work
   ```

3. **Test these scenarios:**
   - [ ] Can view My Work dashboard
   - [ ] Can create a task
   - [ ] Can create a memo
   - [ ] Can create a reminder
   - [ ] Can filter tasks
   - [ ] Can update task status
   - [ ] Can snooze reminder
   - [ ] Can mark reminder as complete
   - [ ] Manager can assign task
   - [ ] Regular user cannot assign task
   - [ ] Cannot access other company's data

---

## ⚠️ COMMON ISSUES & FIXES

### Issue: "Cannot find module '@/lib/prisma'"
**Fix:** Ensure prisma client is properly initialized in `lib/prisma.ts`

### Issue: "Directories already exist"
**Fix:** That's fine! Just copy files directly to existing directories

### Issue: "Cannot find module 'AuthContext'"
**Fix:** Update import path based on your auth setup. Use `useAuth()` from your existing auth provider.

### Issue: "MobileNav not found"
**Fix:** Ensure `app/components/MobileNav.tsx` exists. This should already be in your project.

### Issue: "Database migration fails"
**Fix:** Check that Prisma schema syntax is correct. Run `npx prisma validate`

---

## 🎯 TOTAL FILES TO CREATE

**API Routes:** 11 files
**Frontend Pages:** 7 files
**Components:** 3 files
**Total:** 21 files

All content is provided in the generated files in `C:\My Data\Workspace\Ledger\`

---

## 📝 DOCUMENTATION FILES CREATED

- `MY_WORK_MODULE_STRUCTURE.md` - Overview
- `MY_WORK_COMPLETE_GUIDE.md` - Full guide
- `FILE_CREATION_SUMMARY.md` - This comprehensive summary
- `QUICK_START.md` - Quick reference (this file)

---

## ✅ FINAL VERIFICATION

Run this command to verify all routes are registered:
```bash
npm run dev
```

Then test with curl:
```bash
# Get tasks
curl -X GET http://localhost:3000/api/my-work/tasks?view=MY&page=1&limit=20

# Create task (replace TOKEN with actual JWT)
curl -X POST http://localhost:3000/api/my-work/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"title":"Test Task","priority":"HIGH"}'
```

---

## 🚀 YOU'RE READY!

All files have been generated and are ready to copy. Follow the mapping table above and you'll have a fully functional My Work module in your BrickBook application.

**Total Implementation Time:** ~30-45 minutes (including copying and testing)

Good luck! 🎉
