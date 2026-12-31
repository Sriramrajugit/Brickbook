# Production Database Verification Checklist

**Date:** December 31, 2026  
**Purpose:** Verify which My Work tables actually exist in production PostgreSQL

---

## ⚠️ CRITICAL: Check Production Database NOW

Run these commands against your **production PostgreSQL database** to verify table existence.

### Method 1: Quick Check via psql

```bash
# Connect to production database
psql -U postgres -d brickbook -h your-prod-host.com

# Then run this query
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name;
```

**Expected Output (if tables exist):**
```
     table_name      
--------------------
 app_notifications
 project_memos
 project_tasks
 task_reminder_events
 voice_sessions
(5 rows)
```

---

### Method 2: Check All Tables (Get Full Picture)

```bash
psql -U postgres -d brickbook -h your-prod-host.com -c \
  "SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public' 
   ORDER BY table_name;"
```

**Copy-paste the output here to analyze which tables exist**

---

### Method 3: Use DBeaver or pgAdmin

If you have GUI access:
1. Connect to production database
2. Navigate to **Schemas > public > Tables**
3. Look for:
   - `app_notifications` ❌ or ✅
   - `project_memos` ❌ or ✅
   - `project_tasks` ❌ or ✅
   - `task_reminder_events` ❌ or ✅
   - `voice_sessions` ❌ or ✅

---

## 📋 My Work Tables Status

Fill in what you find:

| Table Name | Exists? | Rows | Notes |
|------------|---------|------|-------|
| `project_memos` | ⬜ ❌ ✅ | | |
| `project_tasks` | ⬜ ❌ ✅ | | |
| `voice_sessions` | ⬜ ❌ ✅ | | |
| `app_notifications` | ⬜ ❌ ✅ | | |
| `task_reminder_events` | ⬜ ❌ ✅ | | |

---

## 🔍 If Tables DON'T Exist

If you find that **any/all of these tables are MISSING**, we need to:

### Option A: Create Tables via Migration
```bash
# In your local dev environment
cd C:\My Data\Workspace\Ledger

# Create a new migration
npx prisma migrate dev --name add_my_work_tables

# This will:
# 1. Generate migration SQL
# 2. Apply to local database
# 3. Create migration file in prisma/migrations/

# Then push to production
npx prisma migrate deploy
```

### Option B: Use db push (if no migrations exist)
```bash
# Generate Prisma client
npx prisma generate

# Push schema to production database
npx prisma db push --skip-generate

# This will create all missing tables
```

### Option C: Manual SQL Script
If you need to run manually, I can generate a SQL creation script for each table.

---

## 📊 Expected Database Schema (from schema.prisma)

**Lines 532-700 define these models:**

```
✅ ProjectMemo (project_memos)
   - 10 columns
   - 4 indexes
   - 4 foreign keys

✅ ProjectTask (project_tasks)
   - 20 columns
   - 6 indexes
   - 5 foreign keys

✅ VoiceSession (voice_sessions)
   - 11 columns
   - 3 indexes
   - 2 foreign keys

✅ AppNotification (app_notifications)
   - 10 columns
   - 3 indexes
   - 3 foreign keys

✅ TaskReminderEvent (task_reminder_events)
   - 7 columns
   - 3 indexes
   - 3 foreign keys
```

---

## 🔗 Check for Related Tables

Also verify these tables exist (they should, as they're older):
- `companies` ✅ or ❌
- `users` ✅ or ❌
- `accounts` ✅ or ❌
- `sites` ✅ or ❌
- `advances` ✅ or ❌ (needed for cascade delete fix)

```bash
psql -U postgres -d brickbook -h your-prod-host.com -c \
  "SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public' 
   ORDER BY table_name;" | grep -E '(companies|users|accounts|sites|advances|project_|app_notification|task_reminder)'
```

---

## ⚠️ IMPORTANT DISCOVERY QUESTIONS

**Before proceeding with deployment, answer these:**

1. **Are the My Work tables in production database?**
   - YES → Proceed with deployment
   - NO → Need to run Prisma migrations first

2. **Do you have migration history?**
   - YES → Use `npx prisma migrate deploy`
   - NO → Use `npx prisma db push`

3. **Is production database managed by you?**
   - YES → You can run migrations directly
   - NO → Need to request DBA to run migrations

4. **Do you have Prisma migrations folder?**
   ```bash
   ls -la C:\My Data\Workspace\Ledger\prisma\migrations\
   ```
   - Has folders? → Migration history exists
   - Empty? → No migrations, need to run `db push`

---

## 🛠️ WHAT TO DO BASED ON FINDINGS

### Scenario 1: Tables Exist ✅
```
Next steps:
1. ✅ Deploy code (apps, APIs, components)
2. ✅ Update navigation
3. ✅ Run tests
4. ✅ Monitor in production
```

### Scenario 2: Tables Don't Exist ❌
```
Next steps:
1. ❌ STOP - Don't deploy yet
2. Create tables via migration:
   npx prisma migrate dev --name add_my_work_tables
3. Deploy migration to production:
   npx prisma migrate deploy
4. THEN deploy code
```

### Scenario 3: Some Tables Exist, Some Don't
```
This is concerning - indicates partial deployment
Next steps:
1. ❌ STOP - Don't deploy yet
2. Identify which tables are missing
3. Run full migration to create all:
   npx prisma db push --skip-generate
4. Verify all tables exist
5. THEN deploy code
```

---

## 📝 Verification Script

Save this and run against production:

```sql
-- Production Database Verification Report
-- Generated: 2026-12-31

-- Section 1: My Work Tables Status
SELECT 
  'My Work Tables' as check_category,
  CASE 
    WHEN COUNT(*) = 5 THEN '✅ ALL TABLES EXIST' 
    WHEN COUNT(*) > 0 THEN '⚠️ PARTIAL TABLES'
    ELSE '❌ NO TABLES'
  END as status,
  COUNT(*) as count_found
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events');

-- Section 2: Individual Table Status
SELECT 
  CASE 
    WHEN table_name = 'project_memos' THEN 'ProjectMemo'
    WHEN table_name = 'project_tasks' THEN 'ProjectTask'
    WHEN table_name = 'voice_sessions' THEN 'VoiceSession'
    WHEN table_name = 'app_notifications' THEN 'AppNotification'
    WHEN table_name = 'task_reminder_events' THEN 'TaskReminderEvent'
  END as model_name,
  table_name,
  '✅ EXISTS' as status
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name;

-- Section 3: Check if missing
SELECT 
  'ProjectMemo' as model_name,
  'project_memos' as table_name,
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='project_memos' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END as status
UNION ALL
SELECT 'ProjectTask', 'project_tasks', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='project_tasks' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
UNION ALL
SELECT 'VoiceSession', 'voice_sessions', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='voice_sessions' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
UNION ALL
SELECT 'AppNotification', 'app_notifications', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='app_notifications' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
UNION ALL
SELECT 'TaskReminderEvent', 'task_reminder_events', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='task_reminder_events' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
ORDER BY table_name;

-- Section 4: Check Advance table for cascade delete
SELECT 
  'Advance Foreign Keys' as check_category,
  CASE WHEN EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name='advances' AND column_name='transaction_id'
  ) THEN '✅ transactionId EXISTS' ELSE '❌ transactionId MISSING' END as status;
```

---

## 📞 Next Action

**Please run the quick check and let me know:**

1. What is the output of:
```bash
psql -U postgres -d brickbook -c \
  "SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public' 
   AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events');"
```

2. Do these tables exist in production?
   - ✅ All 5 exist → Ready to deploy
   - ❌ None exist → Need to run migrations first
   - ⚠️ Some exist → Need to investigate

---

**Status:** ⏸️ AWAITING DATABASE VERIFICATION

Once you run these checks, we can determine the exact deployment path needed!
