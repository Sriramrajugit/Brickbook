# COMPLETE DATABASE SETUP FIX

## 🚨 If You're Getting "relation 'project_tasks' does not exist"

This means the table hasn't been created yet. Here's the complete fix:

---

## ✅ Solution: Use Prisma to Create Tables

Instead of running raw SQL, let Prisma create/update the tables:

```bash
# Terminal: Go to your project
cd C:\My Data\Workspace\Ledger

# Step 1: Sync database with schema
npx prisma db push

# This will:
# ✅ Create missing tables (project_tasks, etc.)
# ✅ Add missing columns (accountId)
# ✅ Create missing indexes
# ✅ All in one command!
```

After this command completes successfully:

```bash
# Step 2: Regenerate Prisma client
npx prisma generate

# Step 3: Restart dev server
npm run dev
```

---

## Why This Works

Prisma `db push` is designed for:
- Development mode (which you're in)
- Creating tables from schema
- Adding/modifying columns
- Creating indexes
- NO migration files needed

---

## If You Still Want to Use SQL

Only do this AFTER `npx prisma db push` creates the tables:

```sql
-- This will work after tables exist:
ALTER TABLE project_tasks 
ADD COLUMN "accountId" INTEGER;

ALTER TABLE project_tasks
ADD CONSTRAINT project_tasks_accountid_fkey
FOREIGN KEY ("accountId") REFERENCES accounts(id) ON DELETE SET NULL;

CREATE INDEX project_tasks_companyid_accountid_dueat_idx 
ON project_tasks("companyId", "accountId", "dueAt");
```

---

## 📋 Complete Step-by-Step

### Step 1: Create All Tables (1 minute)
```bash
cd C:\My Data\Workspace\Ledger
npx prisma db push
```
✅ When it asks to reset: Type `y` and press Enter
✅ Wait for completion

### Step 2: Regenerate Prisma (30 seconds)
```bash
npx prisma generate
```

### Step 3: Uncomment accountId (30 seconds)
- Open: `app/api/my-work/tasks/route.ts`
- Find line ~79
- Change: `// accountId: accountId || undefined,`
- To: `accountId: accountId || undefined,`
- Save file

### Step 4: Restart Server (30 seconds)
```bash
npm run dev
```

### Step 5: Test (1 minute)
1. Browser: http://localhost:3000/my-work/create
2. Select: TASK
3. Fill form with account
4. Click: Create Entry
5. ✅ Should work without error!

---

## ⚠️ Important Notes

**About `npx prisma db push`:**
- Safe for development ✅
- Modifies existing database
- Creates tables if missing ✅
- Adds columns if missing ✅
- Preserves existing data ✅

**When it asks to reset:**
- Choose `y` to reset database
- This clears all test data (OK for dev)
- Recreates schema from scratch

---

## 🎯 Total Time Required

| Step | Time | Action |
|------|------|--------|
| 1 | 1 min | `npx prisma db push` |
| 2 | 30 sec | `npx prisma generate` |
| 3 | 30 sec | Uncomment line in code |
| 4 | 30 sec | `npm run dev` |
| 5 | 1 min | Test in browser |
| **TOTAL** | **~4 minutes** | **Done!** |

---

## ✅ Success Indicators

✅ `npx prisma db push` completes without errors
✅ `npx prisma generate` completes without errors
✅ Dev server starts: `npm run dev`
✅ No "Unknown argument `accountId`" error when creating task
✅ Task saves with account info

---

## 🆘 If `npx prisma db push` Fails

### Error: "P3005 database is not empty"
```bash
# Try pushing with --skip-generate:
npx prisma db push --skip-generate

# Or reset everything:
npx prisma migrate reset
```

### Error: "P1001 can't reach database"
```bash
# Check DATABASE_URL in .env:
cat .env | grep DATABASE_URL

# Make sure PostgreSQL is running
# Restart PostgreSQL if needed
```

### Error: "P1017 server closed connection"
```bash
# Restart PostgreSQL and try again:
npx prisma db push
```

---

## 📝 Final Checklist

- [ ] Ran: `npx prisma db push`
- [ ] Saw: "✓ Synced ... with schema (X tables)" or similar
- [ ] Ran: `npx prisma generate`
- [ ] Uncommented: `accountId: accountId || undefined,` in task API
- [ ] Ran: `npm run dev`
- [ ] Dev server started successfully
- [ ] Can create task with account without error

---

## 🚀 You're Done!

That's it! Once Prisma syncs the database:
✅ Memos list page works (from Part A)
✅ Tasks with account work (from Part B)
✅ No more database errors!

**Next:** Go back to Part A and B from COPY_PASTE_SOLUTIONS.md if you haven't done those yet.
