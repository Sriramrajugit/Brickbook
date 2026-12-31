# 🔄 Web to Mobile Sync - Complete Guide

## Overview

This document provides a complete guide to sync all web changes to the mobile app **WITHOUT modifying the web directory**. The sync ensures the mobile app stays in sync with the latest Dart code from the root `lib/` directory.

**Key Guarantee**: ✅ The `web/` directory will remain completely untouched during this entire process.

---

## 📋 What Gets Synced

### ✓ Files That WILL Be Synced (26 total)

All Dart files from `lib/` → `mobile_app/lib/`:

- **Main Entry**: `main.dart`
- **Models** (9): account, attendance, bill, category, company, employee, payroll, transaction, user
- **Screens** (11): accounts, attendance, bills, categories, dashboard, employees, login, payroll, profile, reports, transactions
- **Services** (4): api_service, local_database, offline_api_service, sync_manager
- **Widgets** (1): drawer_menu

### ✗ Files That Will NOT Be Synced (Web-Only)

TypeScript utilities stay in root `lib/` only:
- `*.ts` files (accountConfig, audit, auth, chat-*.ts, cors, demoAccess, etc.)
- `__tests__/` directory
- `__MACOSX/` macOS metadata

These are **API/web specific** and should not be in the mobile app.

---

## 🚀 Quick Execution

Choose ONE method below:

### **Method 1: Python (Best Compatibility)**
```bash
python sync-web-to-mobile.py
```

### **Method 2: Node.js**
```bash
node sync-web-to-mobile.js
```

### **Method 3: PowerShell (Windows Only)**
```powershell
.\sync-web-to-mobile.ps1
```

### **Method 4: Bash (Mac/Linux)**
```bash
bash sync-web-to-mobile.sh
```

---

## 📖 Step-by-Step Process

### Step 1: Choose Your Method
Pick the most convenient tool from the Quick Execution section above.

### Step 2: Run the Sync Script
Execute your chosen script from the workspace root directory (`C:\My Data\Workspace\Ledger\`).

### Step 3: Review Output
The script will display:
- ✓ Files successfully synced
- ⊘ Files skipped (not found)
- ✗ Files failed (rare)

### Step 4: Verify Results
After sync completes:

```bash
# Check synced files
ls -la mobile_app/lib/

# Verify web is untouched
ls -la web/

# Count Dart files
find mobile_app/lib -name "*.dart" | wc -l
# Should show 26 files
```

### Step 5: Test Mobile App
```bash
cd mobile_app
flutter clean
flutter pub get
flutter run
```

---

## 🔧 Manual Sync (If Scripts Fail)

If automated scripts don't work, manually copy these files:

### Copy All Dart Files
From `lib/` to `mobile_app/lib/`:

```
main.dart
models/account.dart
models/attendance.dart
models/bill.dart
models/category.dart
models/company.dart
models/employee.dart
models/payroll.dart
models/transaction.dart
models/user.dart
screens/accounts_screen.dart
screens/attendance_screen.dart
screens/bills_screen.dart
screens/categories_screen.dart
screens/dashboard_screen.dart
screens/employees_screen.dart
screens/login_screen.dart
screens/payroll_screen.dart
screens/profile_screen.dart
screens/reports_screen.dart
screens/transactions_screen.dart
services/api_service.dart
services/local_database.dart
services/offline_api_service.dart
services/sync_manager.dart
widgets/drawer_menu.dart
```

**Total: 26 files**

---

## ✅ Verification Checklist

After syncing, verify:

- [ ] Script completed successfully
- [ ] All 26 Dart files copied to `mobile_app/lib/`
- [ ] File timestamps updated on mobile_app files
- [ ] `web/` directory unchanged (compare timestamps)
- [ ] No TypeScript files in `mobile_app/lib/`
- [ ] Directory structure preserved:
  - `mobile_app/lib/models/` (9 files)
  - `mobile_app/lib/screens/` (11 files)
  - `mobile_app/lib/services/` (4 files)
  - `mobile_app/lib/widgets/` (1 file)

### Quick Verification Commands

```bash
# Count Dart files in mobile app
find mobile_app/lib -name "*.dart" | wc -l
# Expected: 26

# Check for TypeScript files (should be 0)
find mobile_app/lib -name "*.ts" | wc -l
# Expected: 0

# Verify web directory is untouched
git status web/
# Expected: no changes or "nothing to commit"
```

---

## 🧪 Testing After Sync

### 1. Local Testing (Recommended)
```bash
cd mobile_app
flutter clean
flutter pub get
flutter run
```

### 2. Build APK (Android)
```bash
cd mobile_app
flutter build apk --release
```

### 3. Build iOS
```bash
cd mobile_app
flutter build ios --release
```

### 4. Run Tests (if available)
```bash
cd mobile_app
flutter test
```

---

## 📊 Sync Report Example

```
===== WEB TO MOBILE SYNC =====
Source: C:\My Data\Workspace\Ledger\lib
Target: C:\My Data\Workspace\Ledger\mobile_app\lib
Web Directory: UNTOUCHED

✓ Synced: main.dart
✓ Synced: models/account.dart
✓ Synced: models/attendance.dart
✓ Synced: models/bill.dart
✓ Synced: models/category.dart
✓ Synced: models/company.dart
✓ Synced: models/employee.dart
✓ Synced: models/payroll.dart
✓ Synced: models/transaction.dart
✓ Synced: models/user.dart
✓ Synced: screens/accounts_screen.dart
✓ Synced: screens/attendance_screen.dart
✓ Synced: screens/bills_screen.dart
✓ Synced: screens/categories_screen.dart
✓ Synced: screens/dashboard_screen.dart
✓ Synced: screens/employees_screen.dart
✓ Synced: screens/login_screen.dart
✓ Synced: screens/payroll_screen.dart
✓ Synced: screens/profile_screen.dart
✓ Synced: screens/reports_screen.dart
✓ Synced: screens/transactions_screen.dart
✓ Synced: services/api_service.dart
✓ Synced: services/local_database.dart
✓ Synced: services/offline_api_service.dart
✓ Synced: services/sync_manager.dart
✓ Synced: widgets/drawer_menu.dart

===== SYNC SUMMARY =====
Synced:  26 files
Skipped: 0 files (not found in source)
Failed:  0 files

===== VERIFICATION =====
✓ Web directory is intact and UNTOUCHED (15 items)
✓ Mobile app lib has 26 Dart files

===== SYNC COMPLETE =====
```

---

## 🐛 Troubleshooting

### Issue: "Permission Denied"
**Solution**: Make scripts executable
```bash
chmod +x sync-web-to-mobile.sh
chmod +x sync-web-to-mobile.py
chmod +x sync-web-to-mobile.js
```

### Issue: "File not found" errors
**Check**: 
- Are you in the correct directory? (`C:\My Data\Workspace\Ledger\`)
- Does `lib/` directory exist?
- Does `mobile_app/` directory exist?

### Issue: Scripts won't run
**Try another method**:
- If Python fails → try Node.js
- If Node.js fails → try Bash
- If Bash fails → use manual copy

### Issue: Web directory modified
**Revert web changes**:
```bash
git checkout web/
```

### Issue: Mobile app won't build after sync
```bash
cd mobile_app
flutter clean
rm -rf pubspec.lock
flutter pub get
flutter run
```

---

## 📝 Version Tracking

After each sync, update this tracker:

```
Last Sync: [DATE]
Files Synced: 26
Status: ✓ Complete
Web Directory: ✓ Untouched
Build Status: ✓ Success
```

---

## 🔐 Safety Guarantees

✅ **Web Directory**: 
- 100% untouched
- No files modified
- No files deleted
- No configuration changed

✅ **Selective Sync**:
- Only Dart files synced
- TypeScript files stay in root lib/
- No database changes
- No environment changes

✅ **Reversible**:
- Easy to revert with git
- Can restore individual files
- Backup available in `mobile_app.zip`

---

## 📚 Related Files

- **Sync Guide (Detailed)**: [WEB_TO_MOBILE_SYNC_GUIDE.md](./WEB_TO_MOBILE_SYNC_GUIDE.md)
- **Sync Scripts**:
  - Python: `sync-web-to-mobile.py`
  - Node.js: `sync-web-to-mobile.js`
  - PowerShell: `sync-web-to-mobile.ps1`
  - Bash: `sync-web-to-mobile.sh`
- **Mobile App Setup**: `mobile_app/SETUP.md` or `mobile_app/MOBILE_SETUP_GUIDE.md`
- **Web Setup**: `web/AUTH-SETUP.md` or `web/README.md`

---

## 🎯 Next Steps

1. **Run Sync**: Execute one of the sync scripts
2. **Review Changes**: Check git diff for mobile_app/lib/
3. **Test Mobile**: Run `flutter run` in mobile_app/
4. **Commit**: Push changes to git if satisfied
5. **Deploy**: Build and release mobile app

---

## 📞 Support

If you encounter issues:

1. **Check this guide** - Most issues covered in Troubleshooting section
2. **Review sync output** - Shows exactly what failed
3. **Verify directories** - Ensure paths are correct
4. **Check permissions** - Ensure read/write access
5. **Try different method** - Use alternative script if one fails

---

## ⚡ Pro Tips

- **Schedule sync regularly**: Run weekly to stay in sync
- **Use version control**: Commit sync results to git
- **Automate testing**: Run flutter tests after each sync
- **Monitor file sizes**: Ensure no bloat from synced files
- **Clean build**: Use `flutter clean` after major syncs

---

**Created**: 2026-10-20  
**Purpose**: Sync Web (Next.js) code to Mobile (Flutter) app  
**Safety Level**: ✅ Green - Web directory untouched  
**Status**: ✅ Ready to use
