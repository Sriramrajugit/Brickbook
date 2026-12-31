# Web to Mobile Sync Guide

## Overview
This guide provides detailed instructions for syncing web changes to the mobile app **WITHOUT** modifying the web directory.

**Important**: The web (`web/`) directory will remain completely untouched. Only the root `lib/` changes are synced to `mobile_app/lib/`.

## Quick Start

### Option 1: Using Node.js (Recommended)
```bash
node sync-web-to-mobile.js
```

### Option 2: Using PowerShell (Windows)
```powershell
.\sync-web-to-mobile.ps1
```

### Option 3: Using Bash (Mac/Linux)
```bash
bash sync-web-to-mobile.sh
```

## Manual Sync (If Scripts Don't Work)

If the automated scripts fail, follow these manual steps:

### Files to Sync from `lib/` to `mobile_app/lib/`:

#### 1. Main Entry Point
- Source: `lib/main.dart`
- Target: `mobile_app/lib/main.dart`

#### 2. Models (9 files)
```
lib/models/account.dart          → mobile_app/lib/models/account.dart
lib/models/attendance.dart       → mobile_app/lib/models/attendance.dart
lib/models/bill.dart             → mobile_app/lib/models/bill.dart
lib/models/category.dart         → mobile_app/lib/models/category.dart
lib/models/company.dart          → mobile_app/lib/models/company.dart
lib/models/employee.dart         → mobile_app/lib/models/employee.dart
lib/models/payroll.dart          → mobile_app/lib/models/payroll.dart
lib/models/transaction.dart      → mobile_app/lib/models/transaction.dart
lib/models/user.dart             → mobile_app/lib/models/user.dart
```

#### 3. Screens (11 files)
```
lib/screens/accounts_screen.dart    → mobile_app/lib/screens/accounts_screen.dart
lib/screens/attendance_screen.dart  → mobile_app/lib/screens/attendance_screen.dart
lib/screens/bills_screen.dart       → mobile_app/lib/screens/bills_screen.dart
lib/screens/categories_screen.dart  → mobile_app/lib/screens/categories_screen.dart
lib/screens/dashboard_screen.dart   → mobile_app/lib/screens/dashboard_screen.dart
lib/screens/employees_screen.dart   → mobile_app/lib/screens/employees_screen.dart
lib/screens/login_screen.dart       → mobile_app/lib/screens/login_screen.dart
lib/screens/payroll_screen.dart     → mobile_app/lib/screens/payroll_screen.dart
lib/screens/profile_screen.dart     → mobile_app/lib/screens/profile_screen.dart
lib/screens/reports_screen.dart     → mobile_app/lib/screens/reports_screen.dart
lib/screens/transactions_screen.dart → mobile_app/lib/screens/transactions_screen.dart
```

#### 4. Services (4 files)
```
lib/services/api_service.dart        → mobile_app/lib/services/api_service.dart
lib/services/local_database.dart     → mobile_app/lib/services/local_database.dart
lib/services/offline_api_service.dart → mobile_app/lib/services/offline_api_service.dart
lib/services/sync_manager.dart       → mobile_app/lib/services/sync_manager.dart
```

#### 5. Widgets (1 file)
```
lib/widgets/drawer_menu.dart → mobile_app/lib/widgets/drawer_menu.dart
```

**Total: 26 files to sync**

## Verification Checklist

After syncing, verify:

- [ ] All 26 files copied successfully
- [ ] `mobile_app/lib/` has updated timestamps
- [ ] `web/` directory is completely untouched
- [ ] `lib/__MACOSX/` macOS metadata (can be ignored)
- [ ] `lib/` TypeScript files (not synced to mobile - these are for web API only)

### Files NOT to Sync (Web/API utilities)
These TypeScript files stay in root `lib/` only:
```
lib/accountConfig.ts
lib/audit.ts
lib/auth.ts
lib/chat-*.ts (all chat files)
lib/cors.ts
lib/demoAccess.ts
lib/formDataUtils.ts
lib/formatters.ts
lib/packageModules.ts
lib/prisma.ts
lib/stock-service.ts
lib/transactionConfig.ts
lib/__tests__/demoAccess.test.ts
```

These are **NOT** copied to mobile as they are web/API specific.

## Testing After Sync

1. **Review Changes**
   ```bash
   cd mobile_app
   git diff lib/
   ```

2. **Run Mobile App**
   ```bash
   cd mobile_app
   flutter clean
   flutter pub get
   flutter run
   ```

3. **Build APK (Android)**
   ```bash
   cd mobile_app
   flutter build apk
   ```

4. **Build iOS**
   ```bash
   cd mobile_app
   flutter build ios
   ```

## Troubleshooting

### Permission Denied
On Mac/Linux, make scripts executable:
```bash
chmod +x sync-web-to-mobile.sh
chmod +x sync-web-to-mobile.js
```

### Files Not Copying
- Check file paths are correct
- Ensure `lib/` source directory exists
- Verify `mobile_app/lib/` directory exists

### Merge Conflicts
If using git:
```bash
cd mobile_app
git status  # See changed files
git add lib/  # Stage all lib changes
git commit -m "Sync: Web changes to mobile"
```

## Directory Structure After Sync

```
Ledger/
├── lib/                           (SOURCE - Root lib with Dart + TypeScript)
│   ├── main.dart
│   ├── models/
│   ├── screens/
│   ├── services/
│   ├── widgets/
│   ├── *.ts (TypeScript files - web only)
│   └── __MACOSX/ (ignore)
│
├── mobile_app/
│   ├── lib/                      (TARGET - Mobile app Dart files)
│   │   ├── main.dart
│   │   ├── models/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── widgets/
│   │   └── Lib_21_SEp_2026.zip  (old backup - can be deleted)
│   ├── pubspec.yaml
│   └── ... (other Flutter files)
│
└── web/                          (UNTOUCHED - Keep as-is)
    ├── app/
    ├── lib/
    ├── package.json
    └── ... (other Next.js files)
```

## Summary

✓ **Synced to Mobile**: Dart files (models, screens, services, widgets)
✓ **Web Status**: Completely untouched
✗ **Not Synced**: TypeScript utilities (web/API specific)

## Support

For issues or questions:
1. Check if all 26 files were synced
2. Verify `mobile_app/lib/` has latest timestamps
3. Run `flutter doctor` to check Flutter environment
4. Test with `flutter run` in mobile_app directory
