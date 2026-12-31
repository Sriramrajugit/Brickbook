# Database Check Results - Next Steps Guide

**Instructions:** After you check your production database, fill in this document to determine your exact deployment path.

---

## 🔍 STEP 1: Check Production Database

Run this command against your production PostgreSQL:

```bash
psql -U postgres -d brickbook -h <your-prod-host> -c \
  "SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public' 
   AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
   ORDER BY table_name;"
```

**Copy paste the output below:**

```
[PASTE YOUR OUTPUT HERE]
```

---

## ✅ SCENARIO A: All 5 Tables Exist

**Expected Output:**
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

### ✅ You're Good! Proceed with Deployment

**Deployment Steps:**
```bash
# 1. Update navigation components
# File: app/components/Navigation.tsx
# File: app/components/MobileNav.tsx
# Add "My Work" link

# 2. Build
npm run build

# 3. Deploy code
git pull origin main
npm start

# 4. Verify
curl -H "Authorization: Bearer {token}" \
  "https://your-prod.com/api/my-work/tasks?limit=5"
```

**Files to Deploy:**
- ✅ All 23 files (pages, APIs, components)
- ✅ Dashboard update
- ✅ Navigation updates
- ✅ Transaction cascade delete fix

**Estimated Time:** 15-30 minutes

---

## ❌ SCENARIO B: NO Tables Exist

**Output would be:**
```
 table_name 
------------
(0 rows)
```

### ❌ STOP! Must Create Tables First

**Root Cause:** My Work tables were defined in schema but never migrated to production.

**Solution: Run Prisma Migration**

```bash
# Step 1: Create migration (run locally)
cd C:\My Data\Workspace\Ledger
npx prisma migrate dev --name add_my_work_tables

# This will:
# - Generate migration SQL
# - Apply to your local dev database
# - Create migration file in prisma/migrations/

# Step 2: Deploy migration to production
npx prisma migrate deploy

# This will:
# - Read all migrations in prisma/migrations/
# - Apply only unapplied migrations to production
# - Create all My Work tables in production

# Step 3: Verify tables were created
psql -U postgres -d brickbook -c \
  "SELECT COUNT(*) as table_count FROM information_schema.tables 
   WHERE table_schema='public' AND table_name IN 
   ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events');"

# Should return: table_count = 5

# Step 4: NOW deploy code
git pull origin main
npm run build
npm start
```

**Files to Deploy (AFTER migration):**
- ✅ All 23 new files
- ✅ Dashboard update
- ✅ Navigation updates
- ✅ Transaction cascade delete fix

**Estimated Time:** 30-45 minutes (includes migration + code deployment)

---

## ⚠️ SCENARIO C: SOME Tables Exist (1-4 tables)

**Example Output:**
```
     table_name      
--------------------
 app_notifications
 project_tasks
(2 rows)
```

### ⚠️ PARTIAL DEPLOYMENT - Fix with db push

**Root Cause:** Schema was partially migrated or deployment was incomplete.

**Solution: Use db push to sync all missing tables**

```bash
# Step 1: Generate Prisma client
npx prisma generate

# Step 2: Push schema (creates all missing tables)
npx prisma db push --skip-generate

# This will:
# - Compare Prisma schema with production database
# - Create all missing tables
# - Create all missing indexes
# - Warn about any conflicts

# Step 3: Verify all tables now exist
psql -U postgres -d brickbook -c \
  "SELECT table_name FROM information_schema.tables 
   WHERE table_schema='public' 
   AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
   ORDER BY table_name;"

# Should return all 5 tables

# Step 4: NOW deploy code
git pull origin main
npm run build
npm start
```

**Files to Deploy (AFTER db push):**
- ✅ All 23 new files
- ✅ Dashboard update
- ✅ Navigation updates
- ✅ Transaction cascade delete fix

**Estimated Time:** 30-45 minutes (includes db push + code deployment)

---

## 📋 DECISION TREE

```
Do My Work tables exist in production?
│
├─ YES (All 5 tables) ✅
│  └─ → Go to: SCENARIO A (Proceed with Deployment)
│
├─ NO (0 tables) ❌
│  └─ → Go to: SCENARIO B (Run Migration)
│
└─ PARTIAL (1-4 tables) ⚠️
   └─ → Go to: SCENARIO C (Use db push)
```

---

## 🚀 AFTER Tables Are Ready

**Common steps for all scenarios:**

### 1. Update Navigation
```bash
# File 1: app/components/Navigation.tsx
# Add this to navigationItems array:
{ name: 'My Work', href: '/my-work', icon: '📋', roles: ['OWNER', 'SITE_MANAGER', 'GUEST'] }

# File 2: app/components/MobileNav.tsx
# Add this to mobileNavItems array:
{ name: 'My Work', href: '/my-work', icon: '📋' }
```

### 2. Verify Build
```bash
npm run build
# Should complete without errors
# Output: .next/ folder created
```

### 3. Deploy Code
```bash
# Pull latest
git pull origin main

# Install (if needed)
npm ci

# Build
npm run build

# Start
npm start

# Or if using PM2:
pm2 restart brickbook --update-env

# Or if using Docker:
docker-compose restart app
```

### 4. Test API
```bash
# Test My Work API
curl -H "Authorization: Bearer {your-token}" \
  "https://your-prod.com/api/my-work/tasks?limit=5"

# Test dashboard
curl -H "Authorization: Bearer {your-token}" \
  "https://your-prod.com/api/accounts/summary"

# Test cascade delete
curl -X DELETE -H "Authorization: Bearer {your-token}" \
  "https://your-prod.com/api/transactions/123"

# Verify advance was deleted
curl -H "Authorization: Bearer {your-token}" \
  "https://your-prod.com/api/advances?transactionId=123"
# Should return empty
```

### 5. Navigate UI
- [ ] Visit dashboard - verify new layout
- [ ] Click "My Work" - verify navigation hub loads
- [ ] Create new task - verify form works
- [ ] Assign task - verify to employee
- [ ] Mark complete - verify status updates

---

## 📞 Support Commands

If anything goes wrong:

```bash
# Check if Prisma migrations exist
ls -la C:\My Data\Workspace\Ledger\prisma\migrations\

# Check Prisma status
npx prisma migrate status

# View latest migration
npx prisma migrate resolve --applied migration_name

# Rollback last deployment
git revert -m 1 <commit-hash>
```

---

## 🔒 Backup First!

**Before running ANY of these steps:**

```bash
# Backup production database
pg_dump -U postgres -d brickbook > backup_$(date +%Y%m%d_%H%M%S).sql

# Archive it
tar -czf backup_$(date +%Y%m%d_%H%M%S).tar.gz backup_*.sql

# Store in safe location
cp backup_*.tar.gz /backups/
```

---

## ✅ Sign-Off Checklist

Before going live:

- [ ] Database check completed
- [ ] Appropriate scenario identified (A, B, or C)
- [ ] Tables verified to exist in production
- [ ] Code built successfully (`npm run build`)
- [ ] Navigation updated
- [ ] All APIs tested
- [ ] UI verified working
- [ ] Dashboard renders correctly
- [ ] My Work navigation visible
- [ ] Task creation works
- [ ] Delete transaction + cascade delete verified
- [ ] Logs monitored (no errors)

---

## 📊 Deployment Timeline

### If Scenario A (All tables exist)
```
Database Check    : 2 minutes
Build            : 3-5 minutes
Deploy Code      : 5 minutes
Navigation Update: 2 minutes
Testing          : 5-10 minutes
─────────────────────────────
TOTAL            : 15-30 minutes
```

### If Scenario B (No tables exist)
```
Database Check    : 2 minutes
Create Migration  : 2-3 minutes
Deploy Migration  : 5-10 minutes (depends on table sizes)
Build             : 3-5 minutes
Deploy Code       : 5 minutes
Navigation Update : 2 minutes
Testing           : 5-10 minutes
─────────────────────────────
TOTAL             : 30-45 minutes
```

### If Scenario C (Partial tables)
```
Database Check    : 2 minutes
Run db push       : 5-15 minutes
Build             : 3-5 minutes
Deploy Code       : 5 minutes
Navigation Update : 2 minutes
Testing           : 5-10 minutes
─────────────────────────────
TOTAL             : 30-45 minutes
```

---

**Next Action:** Run the database check and report back with output!

**Status:** ⏸️ WAITING FOR YOUR DATABASE CHECK RESULTS
