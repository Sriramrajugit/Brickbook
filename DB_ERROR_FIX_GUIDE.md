# Database Error Fix: "relation 'project_tasks' does not exist"

## Error Message
```
ERROR:  relation "project_tasks " does not exist
```

## What This Means
PostgreSQL cannot find a table called `project_tasks`. This could be because:

1. **Wrong database selected**
2. **Wrong table name**
3. **Table doesn't exist yet**
4. **Schema prefix needed**

---

## 🔧 Troubleshooting Steps

### Step 1: Check Current Database
In PostgreSQL client, run:
```sql
SELECT current_database();
```
✅ Make sure it shows your ledger database (should be something like `ledger_db`)

### Step 2: List All Tables
Run this to see all tables:
```sql
\dt
-- or if that doesn't work, try:
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```

✅ Look for a table with "task" in the name. It might be:
- `project_tasks` ✅ (expected)
- `projecttasks` (without underscore)
- `project_task` (singular)
- Something else?

### Step 3: Find the Correct Table
Once you find the table name, use it in the SQL. For example, if it's `projecttasks`:
```sql
ALTER TABLE projecttasks 
ADD COLUMN "accountId" INTEGER;
```

---

## 🆘 If Tables Don't Exist

If the query shows NO tables, then:
1. Database is empty
2. Prisma hasn't been synced yet

**Run this in terminal:**
```bash
npx prisma db push
```

This creates all tables from schema.prisma

---

## ✅ Common Table Names

Based on the schema, look for these tables:
```
- project_tasks        ← This is what we need
- project_memos
- accounts
- companies
- users
```

---

## 📋 Corrected SQL

Once you confirm the table name, use this SQL:

```sql
-- If table is project_tasks:
ALTER TABLE project_tasks 
ADD COLUMN "accountId" INTEGER;

ALTER TABLE project_tasks
ADD CONSTRAINT project_tasks_accountid_fkey
FOREIGN KEY ("accountId") REFERENCES accounts(id) ON DELETE SET NULL;

CREATE INDEX project_tasks_companyid_accountid_dueat_idx 
ON project_tasks("companyId", "accountId", "dueAt");
```

---

## 🎯 If Column Already Exists

If you get: "ERROR: column 'accountId' already exists"

That's actually GOOD! It means:
- The column already exists ✅
- You can skip to Step 2 (Prisma generate)

Just run:
```bash
npx prisma generate
```

---

## 📝 Quick Checklist

- [ ] Correct database selected (verify with `SELECT current_database();`)
- [ ] Found the project_tasks table (verify with `\dt` or information_schema query)
- [ ] Confirmed table name matches schema
- [ ] SQL executed without errors
- [ ] Check column exists:
  ```sql
  SELECT column_name FROM information_schema.columns 
  WHERE table_name='project_tasks';
  ```
- [ ] Column "accountId" appears in results ✅

---

## 🚀 Next After SQL Works

Once SQL executes successfully:

```bash
# Step 1: Regenerate Prisma client
npx prisma generate

# Step 2: Uncomment accountId in task API
# File: app/api/my-work/tasks/route.ts line 79
# Change: // accountId: accountId || undefined,
# To:     accountId: accountId || undefined,

# Step 3: Restart dev server
npm run dev
```

---

## 💬 If Still Stuck

Please share:
1. The output of: `SELECT current_database();`
2. The output of: `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;`
3. The exact error message you're getting

This will help identify the exact issue!
