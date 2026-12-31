# ✅ Web to Mobile Sync - Execution Checklist

## Pre-Sync Checklist

- [ ] I have read `SYNC_MASTER_GUIDE.md`
- [ ] I understand 26 Dart files will be synced
- [ ] I confirm web/ directory will be UNTOUCHED
- [ ] I'm in the correct directory: `C:\My Data\Workspace\Ledger\`
- [ ] I have one of these available:
  - [ ] Python 3.x
  - [ ] Node.js
  - [ ] PowerShell
  - [ ] Bash

---

## Sync Execution

### Choose Your Method (Pick ONE)

#### Option 1: Python (RECOMMENDED ⭐)
```bash
python sync-web-to-mobile.py
```
- [ ] Command executed
- [ ] No errors in output
- [ ] Shows "SYNC COMPLETE"

#### Option 2: Node.js
```bash
node sync-web-to-mobile.js
```
- [ ] Command executed
- [ ] No errors in output
- [ ] Shows "SYNC COMPLETE"

#### Option 3: PowerShell (Windows)
```powershell
.\sync-web-to-mobile.ps1
```
- [ ] Command executed
- [ ] No errors in output
- [ ] Shows "SYNC COMPLETE"

#### Option 4: Bash (Mac/Linux)
```bash
bash sync-web-to-mobile.sh
```
- [ ] Command executed
- [ ] No errors in output
- [ ] Shows "SYNC COMPLETE"

---

## Post-Sync Verification

### Check Output Summary
```
===== SYNC SUMMARY =====
Synced:  26 files ← MUST BE 26
Skipped: 0 files  ← Should be 0
Failed:  0 files  ← Must be 0
```

- [ ] Synced count is 26
- [ ] Skipped count is 0 (or acceptable)
- [ ] Failed count is 0

### Verify Files Exist

#### Models (9 files)
- [ ] `mobile_app/lib/models/account.dart`
- [ ] `mobile_app/lib/models/attendance.dart`
- [ ] `mobile_app/lib/models/bill.dart`
- [ ] `mobile_app/lib/models/category.dart`
- [ ] `mobile_app/lib/models/company.dart`
- [ ] `mobile_app/lib/models/employee.dart`
- [ ] `mobile_app/lib/models/payroll.dart`
- [ ] `mobile_app/lib/models/transaction.dart`
- [ ] `mobile_app/lib/models/user.dart`

#### Screens (11 files)
- [ ] `mobile_app/lib/screens/accounts_screen.dart`
- [ ] `mobile_app/lib/screens/attendance_screen.dart`
- [ ] `mobile_app/lib/screens/bills_screen.dart`
- [ ] `mobile_app/lib/screens/categories_screen.dart`
- [ ] `mobile_app/lib/screens/dashboard_screen.dart`
- [ ] `mobile_app/lib/screens/employees_screen.dart`
- [ ] `mobile_app/lib/screens/login_screen.dart`
- [ ] `mobile_app/lib/screens/payroll_screen.dart`
- [ ] `mobile_app/lib/screens/profile_screen.dart`
- [ ] `mobile_app/lib/screens/reports_screen.dart`
- [ ] `mobile_app/lib/screens/transactions_screen.dart`

#### Services (4 files)
- [ ] `mobile_app/lib/services/api_service.dart`
- [ ] `mobile_app/lib/services/local_database.dart`
- [ ] `mobile_app/lib/services/offline_api_service.dart`
- [ ] `mobile_app/lib/services/sync_manager.dart`

#### Main + Widgets
- [ ] `mobile_app/lib/main.dart`
- [ ] `mobile_app/lib/widgets/drawer_menu.dart`

### Verify Web Directory Untouched

```
===== VERIFICATION =====
✓ Web directory is intact and UNTOUCHED (15 items)
```

- [ ] Script confirms web/ is untouched
- [ ] No "web/" changes in git status
- [ ] Web directory still has all original files

### File Count Verification

```bash
# Should find exactly 26 Dart files
find mobile_app/lib -name "*.dart" | wc -l
# Expected: 26

# Should find 0 TypeScript files
find mobile_app/lib -name "*.ts" | wc -l
# Expected: 0
```

- [ ] Dart file count is 26
- [ ] TypeScript file count is 0

---

## Testing Phase

### Setup
```bash
cd mobile_app
flutter clean
rm -rf pubspec.lock
flutter pub get
```

- [ ] Commands executed without errors
- [ ] `flutter pub get` completed successfully

### Run Mobile App
```bash
flutter run
```

- [ ] App starts successfully
- [ ] No compilation errors
- [ ] App UI loads
- [ ] Navigation works
- [ ] Basic features functional

### Build Tests (Optional)

#### Android APK Build
```bash
flutter build apk --release
```
- [ ] Build successful
- [ ] APK generated

#### iOS Build
```bash
flutter build ios --release
```
- [ ] Build successful (Mac only)
- [ ] iOS app generated

---

## Git Commit (Optional)

### Review Changes
```bash
git diff --stat mobile_app/lib/
```
- [ ] Shows 26 changed files
- [ ] No web/ changes
- [ ] No unexpected modifications

### Stage Changes
```bash
git add mobile_app/lib/
git status
```
- [ ] All 26 files staged
- [ ] No web/ directory included
- [ ] Clean staging area

### Commit
```bash
git commit -m "Sync: Web changes to mobile app (26 files)"
```
- [ ] Commit created successfully
- [ ] Commit message is clear
- [ ] Can be pushed to origin

### Push (Optional)
```bash
git push origin main
# or your current branch
```
- [ ] Push successful
- [ ] No conflicts
- [ ] Remote updated

---

## Troubleshooting Checklist

### Sync Script Failed?
- [ ] Check if Python/Node.js/PowerShell is installed
- [ ] Verify current directory is workspace root
- [ ] Try alternative sync method
- [ ] Check `SYNC_MASTER_GUIDE.md` Troubleshooting section

### File Not Found?
- [ ] Verify `lib/` directory exists in workspace root
- [ ] Verify `mobile_app/` directory exists
- [ ] Check file permissions (read for source, write for target)
- [ ] Ensure paths use backslashes on Windows

### Web Directory Modified?
- [ ] Immediately run: `git checkout web/`
- [ ] Verify web/ is restored
- [ ] Rerun sync script (should only touch mobile_app/)

### Mobile App Won't Build?
- [ ] Run `flutter clean`
- [ ] Delete `pubspec.lock`
- [ ] Run `flutter pub get`
- [ ] Try `flutter run` again
- [ ] Check `flutter doctor` for setup issues

### Git Conflicts?
- [ ] Review conflicts with `git diff`
- [ ] Resolve conflicts manually
- [ ] Use ours strategy: `git checkout --ours mobile_app/lib/`
- [ ] Commit resolved changes

---

## Success Confirmation

✅ All of the following are TRUE:

- [ ] Sync script completed without errors
- [ ] 26 files successfully synced to mobile_app/lib/
- [ ] Web directory completely untouched
- [ ] No TypeScript files in mobile_app/lib/
- [ ] Mobile app builds successfully
- [ ] Flutter app runs without compilation errors
- [ ] All directory structures match expected layout
- [ ] Git status shows correct changes (or no changes if not committing)

---

## Sign-Off

### Developer Checklist
```
Synced By:     ________________
Date:          ________________
Time:          ________________
Method Used:   ☐ Python  ☐ Node.js  ☐ PowerShell  ☐ Bash
Status:        ☐ Success ☐ Partial ☐ Failed
Notes:         _________________________________
```

### Quality Check
```
Code Review:   ☐ Done  ☐ Pending
Testing:       ☐ Done  ☐ Pending
Deployment:    ☐ Ready ☐ Needs Review
```

---

## Related Documents

📄 **Before Sync**: Read these first
- `SYNC_READY.md` - Quick overview
- `SYNC_MASTER_GUIDE.md` - Complete guide

📊 **Understanding Sync**: Architecture & flow
- `SYNC_ARCHITECTURE.md` - Visual diagrams

🔧 **Reference**: Detailed instructions
- `WEB_TO_MOBILE_SYNC_GUIDE.md` - File-by-file mapping

📝 **This Document**: Execution checklist
- `SYNC_CHECKLIST.md` - You are here

---

## Quick Reference

| Task | Command | Status |
|------|---------|--------|
| Run Sync (Python) | `python sync-web-to-mobile.py` | - |
| Run Sync (Node.js) | `node sync-web-to-mobile.js` | - |
| Check Dart files | `find mobile_app/lib -name "*.dart"\|wc -l` | 26? |
| Test Build | `cd mobile_app && flutter run` | Works? |
| Commit Changes | `git commit -m "Sync: Web to Mobile"` | Done? |
| Push to Remote | `git push origin main` | Done? |

---

## Emergency Procedures

### If Web Directory Was Modified
```bash
# IMMEDIATE: Restore web directory
git checkout web/

# Verify restoration
git status web/

# Should show no changes
```

### If Sync Didn't Complete
```bash
# Try alternative method:
node sync-web-to-mobile.js    # if Python failed

# Or manual copy:
# See WEB_TO_MOBILE_SYNC_GUIDE.md for file list
```

### If Mobile App Won't Build
```bash
cd mobile_app
flutter clean
rm -rf pubspec.lock .dart_tool build/
flutter pub get
flutter run
```

### If Git Conflicts Occur
```bash
# For mobile_app changes only:
git checkout --ours mobile_app/lib/
git add mobile_app/lib/
git commit -m "Resolve conflicts: Keep mobile sync"

# For web directory conflicts (shouldn't happen):
git checkout --theirs web/
git add web/
git commit -m "Preserve web directory"
```

---

**Checklist Version**: 1.0  
**Last Updated**: 2026-10-20  
**Status**: ✅ Ready to Use
