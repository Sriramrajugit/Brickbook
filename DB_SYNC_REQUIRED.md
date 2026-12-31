# 🔧 Database Schema Sync Required

## ⚠️ Issue Found

Your database schema is out of sync with Prisma schema. The Company model expects:
- `auditRetentionDays` column (missing in database)
- `demoExpiryDate` column (missing in database)
- `demoStartedAt` column (missing in database)
- `isDemoAccount` column (missing in database)
- `package` column (missing in database)

## ✅ Solution

### **Option A: Easy (One-Click) - RECOMMENDED**

Double-click this file:
```
setup-db-and-seed.bat
```

This will:
1. ✅ Sync database schema with migrations
2. ✅ Add missing columns to database
3. ✅ Run test data seeding
4. ✅ Ready to use!

---

### **Option B: Manual (Command Prompt)**

```cmd
cd C:\My Data\Workspace\Ledger

REM Step 1: Deploy existing migrations
npx prisma migrate deploy

REM Step 2: If Step 1 fails, use db push for dev
npx prisma db push --skip-generate

REM Step 3: Seed test data
npm run seed:local
```

---

## 🎯 What This Does

1. **Prisma Migrate Deploy:**
   - Runs all pending migrations
   - Adds missing columns to database
   - Syncs schema with actual database

2. **Test Data Seeding:**
   - Adds company, user, accounts, categories, employees
   - All test data is safe (UPSERT only)
   - Production data not affected

---

## 📊 After Setup

| Item | Value |
|------|-------|
| Company | Brickbook.in |
| Test User Email | admin@test.com |
| Test User Password | admin |
| User Role | OWNER |
| Accounts | Bank Account (₹50k), Cash (₹10k) |
| Categories | 8 (Income, Salary, Rent, Utilities, etc.) |
| Employees | 2 (John Doe, Jane Smith) |

---

## 🚀 Next Steps

After setup completes:

```cmd
REM Start web dev server
npm run dev

REM Then in another terminal, start mobile
cd mobile_app
flutter run
```

Login with:
- Email: `admin@test.com`
- Password: `admin`

---

## 🛡️ Production Safety

✅ Only affects LOCAL database
✅ Migrations create structure
✅ Seed only adds test data
✅ Production database untouched
✅ No auto-seeding on install

---

## ⏰ Time Required

- **Database Sync:** 1-2 minutes
- **Data Seeding:** < 1 minute
- **Total:** 2-3 minutes

---

## 🔍 Troubleshooting

### Problem: "Migrate deploy not found"
```
Solution: Your database might be new
Run: npx prisma db push --skip-generate
Then: npm run seed:local
```

### Problem: "Still getting column errors"
```
Solution: Check database connection
echo %DATABASE_URL%
Should show: localhost:5432 (or your dev DB)

If showing production URL, stop!
Set DATABASE_URL to dev database first
```

### Problem: "Permission denied"
```
Solution: Check database user permissions
Make sure DATABASE_URL user can CREATE columns
```

---

**Ready?** Double-click `setup-db-and-seed.bat` or follow Option B! 🚀
