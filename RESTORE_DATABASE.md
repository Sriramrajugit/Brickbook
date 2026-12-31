# 🚨 Database Recovery - Restore All 21 Tables

## ⚠️ Issue
Your database has only **10 tables** but your schema defines **21 tables**.

**Missing tables (11):**
- GoodsReceivedNote
- GoodsReceivedNoteItem
- Item
- Partner
- PartnerBill
- PartnerBillPayment
- PurchaseOrder
- PurchaseOrderAudit
- PurchaseOrderItem
- Supplier
- Audit

---

## 🔧 Fix: Rebuild Database (3 Options)

### **OPTION A: Easy (NO DATA LOSS) - Use db push**
```cmd
cd C:\My Data\Workspace\Ledger
npx prisma db push --skip-generate
```
✅ Adds missing tables
✅ Keeps existing data
✅ No data loss

---

### **OPTION B: Full Reset (WIPE & RECREATE)**
⚠️ **WARNING: This deletes ALL data!**

Only do this if you have NO production data:

```cmd
cd C:\My Data\Workspace\Ledger

REM Drop all tables
npx prisma db push --skip-generate --force-reset

REM Or manually:
REM 1. Drop database: psql -U postgres -c "DROP DATABASE ledger_db;"
REM 2. Create new: psql -U postgres -c "CREATE DATABASE ledger_db;"
REM 3. Run schema: npx prisma db push --skip-generate

REM Seed test data
npm run seed:local
```

---

### **OPTION C: Using Migrations (Safest)**
```cmd
cd C:\My Data\Workspace\Ledger

REM Create new migration for missing tables
npx prisma migrate dev --name add_missing_tables

REM This will:
# 1. Detect differences between schema and database
# 2. Generate migration file
# 3. Apply changes automatically
```

---

## ✅ Recommended: Option A (db push)

```cmd
cd C:\My Data\Workspace\Ledger
npx prisma db push --skip-generate
```

**Why?**
- ✅ Adds missing 11 tables
- ✅ Keeps all existing data
- ✅ No downtime
- ✅ Fastest (< 1 minute)

---

## 📊 What Will Happen

**Before:**
```
Database Tables: 10
- Company
- Site
- User
- Account
- Category
- Transaction
- Employee
- Attendance
- Payroll
- Advance
```

**After:**
```
Database Tables: 21
(All above + 11 new tables)
- Supplier
- Item
- PurchaseOrder
- PurchaseOrderItem
- PurchaseOrderAudit
- GoodsReceivedNote
- GoodsReceivedNoteItem
- Partner
- PartnerBill
- PartnerBillPayment
- Audit
```

---

## 🚀 Step-by-Step (Option A Recommended)

### Step 1: Backup (Optional but recommended)
```cmd
REM Dump current database
pg_dump -U postgres ledger_db > backup.sql
```

### Step 2: Add Missing Tables
```cmd
cd C:\My Data\Workspace\Ledger
npx prisma db push --skip-generate
```

**Expected output:**
```
Datasource "db": PostgreSQL database "ledger_db"

✓ Creating 11 new tables
  - suppliers
  - items
  - purchase_orders
  - purchase_order_items
  - purchase_order_audits
  - goods_received_notes
  - goods_received_note_items
  - partners
  - partner_bills
  - partner_bill_payments
  - audits

✓ Database synced
```

### Step 3: Verify All Tables Exist
```cmd
REM Check database
npx prisma studio

REM Or via psql:
psql -U postgres -d ledger_db -c "\dt"
```

Should show **21 tables** ✅

### Step 4: Seed Test Data (Optional)
```cmd
npm run seed:local
```

---

## ⚠️ Important: How This Happened

Your database was likely reset because:

1. Someone ran `npx prisma migrate reset`
2. Someone ran `npx prisma db push --force-reset`
3. Database server was restarted/recreated
4. Manual deletion of tables
5. Migration baseline issue

**Prevention:**
- Never run destructive commands on production DB
- Always backup before schema changes
- Use migrations in production (not db push)
- Add migration locks to prevent accidental resets

---

## ✅ After Recovery

| Step | Command | Result |
|------|---------|--------|
| 1 | `npx prisma db push --skip-generate` | Add 11 missing tables ✅ |
| 2 | `npx prisma studio` | Verify all 21 tables exist ✅ |
| 3 | `npm run seed:local` | Add test data (optional) ✅ |
| 4 | `npm run dev` | Start dev server ✅ |

---

## 🔍 Verify Success

After running `npx prisma db push --skip-generate`:

```cmd
REM Open Prisma Studio
npx prisma studio
```

Or check via SQL:
```sql
-- Should show 21 tables
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

---

## ❌ If It Fails

### Error: "Column already exists"
```cmd
Means table exists but structure differs
Run: npx prisma db push --skip-generate --force
```

### Error: "Cannot add foreign key"
```cmd
Check related tables exist
Run: npx prisma db push --skip-generate
```

### Error: "Permission denied"
```cmd
Database user needs ALTER permission
Check DATABASE_URL credentials
```

---

## 🎯 Next Action

**Run NOW:**
```cmd
cd C:\My Data\Workspace\Ledger
npx prisma db push --skip-generate
```

Then verify:
```cmd
npx prisma studio
```

**Time needed:** 2-3 minutes

---

**Let me know when done!** Then we'll verify all 21 tables are there. ✅
