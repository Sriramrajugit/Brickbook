# Database Debugging Commands

Run these commands in your PostgreSQL client to debug the issue:

## Command 1: Check Current Database
```sql
SELECT current_database();
```
Expected: `ledger_db` (or your database name)

---

## Command 2: List All Tables
```sql
\dt
```
Or if that doesn't work:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```
Look for: `project_tasks`

---

## Command 3: Check if Table Exists
```sql
SELECT EXISTS(
  SELECT 1 FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'project_tasks'
);
```
Expected: `t` (true) or `1`

---

## Command 4: List Columns in project_tasks
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'project_tasks'
ORDER BY ordinal_position;
```
Expected: Should show columns like id, companyId, createdBy, title, etc.

---

## Command 5: If Table Doesn't Exist
Run in terminal:
```bash
npx prisma db push
```
This will create all tables from your schema.prisma

---

## Alternative SQL (If Column Exists)
If the column already exists, just run:
```bash
npx prisma generate
```

---

## Common Issues & Solutions

### Issue: "relation 'project_tasks' does not exist"
**Cause:** Table doesn't exist or wrong name
**Solution:** 
1. Run `SELECT current_database();` - verify database
2. Run `\dt` - check if any tables exist
3. If no tables: Run `npx prisma db push`

### Issue: "column 'accountId' already exists"
**Cause:** Column was already added
**Solution:** Just run `npx prisma generate`

### Issue: "schema 'public' does not exist"
**Cause:** PostgreSQL schema issue
**Solution:** Run `npx prisma db push` to recreate

---

## Once SQL Works

```bash
# Step 1
npx prisma generate

# Step 2
# Edit: app/api/my-work/tasks/route.ts line 79
# Uncomment: accountId: accountId || undefined,

# Step 3
npm run dev
```

---

## Share Output If Stuck

Please provide output of:
1. `SELECT current_database();`
2. `\dt` (or the information_schema query)
3. The exact error message

This will help identify the issue!
