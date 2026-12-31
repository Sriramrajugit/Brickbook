# ✅ Complete Database & Seeding Setup

## 🎯 Your Situation

Your **Prisma schema** (the configuration) is newer than your **actual database**. 

**Missing columns in database:**
- `auditRetentionDays`
- `demoExpiryDate`
- `demoStartedAt`
- `isDemoAccount`
- `package`

**Solution:** Run database migrations to sync them.

---

## 🚀 Complete Setup (3 Steps - 5 Minutes)

### **Step 1: Sync Database Schema**

Open Command Prompt and run:

```cmd
cd C:\My Data\Workspace\Ledger

npx prisma migrate deploy
```

**What this does:**
- ✅ Runs all pending migrations
- ✅ Adds missing columns to your database
- ✅ Syncs Prisma schema with real database

**Expected output:**
```
4 migrations pending:
- add_package_to_company
- add_project_status
(and others)

✅ 4 migrations have been applied
```

If **migration deploy fails** (older databases), run instead:
```cmd
npx prisma db push --skip-generate
```

---

### **Step 2: Verify Database Connection**

```cmd
REM Check if DATABASE_URL is set correctly
echo %DATABASE_URL%

REM Should show something like:
REM postgresql://user:pass@localhost:5432/ledger_db?schema=public
```

**Important:** Make sure it's pointing to your **LOCAL development database**, NOT production!

---

### **Step 3: Seed Test Data**

```cmd
npm run seed:local
```

**Expected output:**
```
🌱 Seeding test data to local database...
📍 Database: LOCAL DEVELOPMENT ONLY

✅ Company: Brickbook.in
✅ Test User: admin@test.com / password: admin
✅ Added test accounts
✅ Added 8 test categories
✅ Added test employees

✅ Test data seeding complete!
```

---

## ⚡ Quick Commands (Copy & Paste)

```cmd
cd C:\My Data\Workspace\Ledger
npx prisma migrate deploy
npm run seed:local
npm run dev
```

---

## 📋 One-Click Setup

**Or just double-click this file:**
```
setup-db-and-seed.bat
```

It does all 3 steps automatically!

---

## 🛡️ Production Safety

**Your production database will NOT be affected because:**

✅ Seed script checks NODE_ENV = production
✅ Seed script checks DATABASE_URL contains "prod"
✅ Migrations only run on specified DATABASE_URL
✅ Seed never runs automatically

**All operations are LOCAL DEVELOPMENT ONLY**

---

## ✅ After Setup Complete

| Step | Command | Result |
|------|---------|--------|
| 1 | `npx prisma migrate deploy` | Database synced ✅ |
| 2 | `npm run seed:local` | Test data added ✅ |
| 3 | `npm run dev` | Web server running ✅ |
| 4 | `cd mobile_app && flutter run` | Mobile testing ✅ |

**Login with:**
- Email: `admin@test.com`
- Password: `admin`

---

## 🔍 Verify Setup

After seeding, check your database:

```cmd
npx prisma studio
```

This opens a web UI to view your database.

You should see:
- ✅ Company: Brickbook.in
- ✅ User: admin@test.com (OWNER role)
- ✅ 2 Accounts (Bank Account, Cash)
- ✅ 8 Categories
- ✅ 2 Employees

---

## 📚 What Each Step Does

### **Step 1: Prisma Migrate Deploy**

Reads all migration files in `prisma/migrations/`
Checks which ones haven't been applied yet
Applies missing migrations to your database

**Result:** Database structure matches Prisma schema ✅

### **Step 2: Seed Test Data**

Runs `prisma/seed.ts` script manually
Creates:
- Company (Brickbook.in)
- User (admin@test.com / admin)
- Accounts (Bank, Cash)
- Categories (Income, Salary, etc.)
- Employees (John, Jane)

**Result:** Test data ready for web & mobile ✅

### **Step 3: Start Development**

```cmd
npm run dev                    # Web at localhost:3000
cd mobile_app && flutter run   # Mobile app
```

Both use **same database** automatically ✅

---

## 🆘 If It Fails

### Error: "Cannot connect to database"
```
Check: echo %DATABASE_URL%
Should show: localhost:5432 (dev database)
If not, edit .env file with correct database URL
```

### Error: "Permission denied on database"
```
Check: Database user has CREATE/ALTER permissions
Verify username/password in DATABASE_URL
```

### Error: "Migrations not found"
```
Run: npx prisma migrate deploy --skip-validation
Or: npx prisma db push --skip-generate
```

### Error: "Column still missing"
```
Run again: npx prisma migrate deploy
Then: npx prisma db push --force --skip-generate
```

---

## ✨ Summary

**Before:** Database out of sync, seeding failed ❌
**After:** Database synced, test data ready, both web & mobile work ✅

**Time:** 5 minutes
**Complexity:** Easy (just run 3 commands)
**Risk:** Zero (local development only)

---

## 🎯 Next Action

**Choose one:**

**A) Automatic (Easiest):**
```
Double-click: setup-db-and-seed.bat
```

**B) Manual (Step by step):**
```cmd
cd C:\My Data\Workspace\Ledger
npx prisma migrate deploy
npm run seed:local
npm run dev
```

**Let me know when done!** 🚀
