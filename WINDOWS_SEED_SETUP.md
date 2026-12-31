# 🪟 Windows Setup - Safe Local Seeding

## Problem Fixed ✅

**Error:** `'NODE_ENV' is not recognized as an internal or external command`

**Cause:** Windows doesn't understand Unix/Linux environment variable syntax

**Solution:** Using `cross-env` package (works on all platforms)

---

## ✅ 2 Steps to Fix (2 Minutes)

### **Step 1: Install Dependencies**

Option A - **Recommended (GUI):**
1. Run `install-seed-setup.bat` (double-click it)
2. Wait for installation to complete
3. Press Enter when done

Option B - **Manual (Command Prompt):**
```cmd
cd C:\My Data\Workspace\Ledger
npm install
```

This installs:
- ✅ `cross-env` - Makes NODE_ENV work on Windows
- ✅ All other dependencies

---

### **Step 2: Run Seed**

After installation completes, run:

```cmd
npm run seed:local
```

Expected output:
```
✅ Company: Brickbook.in
✅ Test User: admin@test.com / password: admin
✅ Added test accounts
✅ Added 8 test categories
✅ Added test employees

✅ Test data seeding complete!
📊 Web & Mobile apps ready to use with test data
📝 Test credentials: admin@test.com / admin
```

---

## 📋 What Changed

**package.json:**
```json
"seed:local": "cross-env NODE_ENV=development tsx prisma/seed.ts"
```

**devDependencies:**
```json
"cross-env": "^7.0.3"
```

---

## 🎯 Why cross-env?

| Platform | Before | After |
|---|---|---|
| Windows | ❌ Fails | ✅ Works |
| Mac | ✅ Works | ✅ Works |
| Linux | ✅ Works | ✅ Works |

`cross-env` makes the same command work everywhere!

---

## 🚀 Commands (Windows)

```cmd
REM Install dependencies (one time)
npm install

REM Add test data to local database
npm run seed:local

REM Start dev server (no auto-seed)
npm run dev

REM View database
npx prisma studio
```

---

## 🛡️ Still 100% Safe

✅ Production still protected
✅ NODE_ENV check still works
✅ Database URL check still works
✅ UPSERT-only still safe
✅ Manual execution still required

---

## ⏰ Time to Complete

1. **Install:** 1-2 minutes (first time only)
2. **Seed:** 1 minute
3. **Total:** 2-3 minutes

---

## ✨ Next Steps

1. Run `install-seed-setup.bat` OR `npm install`
2. Wait for "added X packages" message
3. Run `npm run seed:local`
4. See test data added successfully ✅

**Then you can:**
```cmd
npm run dev              # Start web dev server
cd mobile_app
flutter run             # Start mobile (uses same DB)
```

---

## 🔍 Troubleshooting

### Problem: "npm: command not found"
```
Solution: Install Node.js from https://nodejs.org/
Restart terminal after installation
```

### Problem: "cross-env not found"
```
Solution: Run npm install again
npm install
```

### Problem: "Seed still fails"
```
Solution: Check NODE_ENV is set correctly
npm run seed:local
```

---

**Ready?** Double-click `install-seed-setup.bat` or run `npm install` then `npm run seed:local`! 🚀
