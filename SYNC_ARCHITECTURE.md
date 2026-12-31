# 📊 Web to Mobile Sync Architecture

## Directory Structure & Sync Flow

```
WORKSPACE: C:\My Data\Workspace\Ledger
│
├─── lib/ (SOURCE)                 ────────────→  mobile_app/lib/ (TARGET)
│    ├── main.dart                                ├── main.dart
│    ├── models/                                  ├── models/
│    │   ├── account.dart                         │   ├── account.dart
│    │   ├── attendance.dart            ✓         │   ├── attendance.dart
│    │   ├── bill.dart              SYNCED        │   ├── bill.dart
│    │   ├── category.dart                        │   ├── category.dart
│    │   ├── company.dart                         │   ├── company.dart
│    │   ├── employee.dart                        │   ├── employee.dart
│    │   ├── payroll.dart                         │   ├── payroll.dart
│    │   ├── transaction.dart                     │   ├── transaction.dart
│    │   └── user.dart                            └── user.dart
│    ├── screens/                                 ├── screens/
│    │   ├── accounts_screen.dart     ✓           │   ├── accounts_screen.dart
│    │   ├── attendance_screen.dart   SYNCED      │   ├── attendance_screen.dart
│    │   ├── bills_screen.dart                    │   ├── bills_screen.dart
│    │   ├── categories_screen.dart               │   ├── categories_screen.dart
│    │   ├── dashboard_screen.dart                │   ├── dashboard_screen.dart
│    │   ├── employees_screen.dart                │   ├── employees_screen.dart
│    │   ├── login_screen.dart                    │   ├── login_screen.dart
│    │   ├── payroll_screen.dart                  │   ├── payroll_screen.dart
│    │   ├── profile_screen.dart                  │   ├── profile_screen.dart
│    │   ├── reports_screen.dart                  │   ├── reports_screen.dart
│    │   └── transactions_screen.dart             └── transactions_screen.dart
│    ├── services/                                ├── services/
│    │   ├── api_service.dart         ✓           │   ├── api_service.dart
│    │   ├── local_database.dart      SYNCED      │   ├── local_database.dart
│    │   ├── offline_api_service.dart             │   ├── offline_api_service.dart
│    │   └── sync_manager.dart                    └── sync_manager.dart
│    ├── widgets/                                 ├── widgets/
│    │   └── drawer_menu.dart         ✓           └── drawer_menu.dart
│    │                                SYNCED
│    ├── *.ts files (NOT SYNCED)
│    │   ├── accountConfig.ts
│    │   ├── auth.ts
│    │   ├── chat-*.ts
│    │   ├── formatters.ts
│    │   └── ... (Web/API utilities only)
│    │
│    └── __MACOSX/ (ignored)
│
├─── mobile_app/                    (FULLY SYNCED)
│    ├── lib/                          ← Updated here
│    ├── pubspec.yaml
│    ├── android/
│    ├── ios/
│    └── flutter.yaml
│
├─── web/                           (⚠️ COMPLETELY UNTOUCHED)
│    ├── app/                          ← NO CHANGES
│    ├── lib/                          ← NO CHANGES
│    ├── package.json                  ← NO CHANGES
│    └── ... (Next.js files)           ← NO CHANGES
│
├─── Sync Scripts (Ready to Use)
│    ├── sync-web-to-mobile.py        ✓ Recommended
│    ├── sync-web-to-mobile.js        ✓ Alternative
│    ├── sync-web-to-mobile.ps1       ✓ Windows only
│    └── sync-web-to-mobile.sh        ✓ Mac/Linux
│
└─── Documentation
     ├── SYNC_MASTER_GUIDE.md         ← START HERE
     ├── WEB_TO_MOBILE_SYNC_GUIDE.md  ← Detailed Reference
     └── SYNC_READY.md                ← Quick Start
```

---

## Sync Flow Diagram

```
                    START
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Choose Sync Script         │
        │  - Python (recommended)     │
        │  - Node.js                  │
        │  - PowerShell               │
        │  - Bash                     │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Execute Script             │
        │  Read: lib/                 │
        │  Write: mobile_app/lib/     │
        │  Ignore: web/               │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Sync 26 Dart Files         │
        │  ✓ 1 main entry             │
        │  ✓ 9 models                 │
        │  ✓ 11 screens               │
        │  ✓ 4 services               │
        │  ✓ 1 widget                 │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Verification Check         │
        │  ✓ 26 files copied          │
        │  ✓ Web is untouched         │
        │  ✓ Timestamps updated       │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Test Mobile App            │
        │  $ flutter clean            │
        │  $ flutter pub get          │
        │  $ flutter run              │
        └─────────────────────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │  Commit to Git (Optional)   │
        │  $ git add mobile_app/lib/  │
        │  $ git commit -m "Sync"     │
        │  $ git push origin          │
        └─────────────────────────────┘
                      │
                      ▼
                    END ✓
```

---

## File Sync Matrix

| Category | Count | Synced | Destination |
|----------|-------|--------|------------|
| Entry Point | 1 | ✓ | `mobile_app/lib/main.dart` |
| Models | 9 | ✓ | `mobile_app/lib/models/` |
| Screens | 11 | ✓ | `mobile_app/lib/screens/` |
| Services | 4 | ✓ | `mobile_app/lib/services/` |
| Widgets | 1 | ✓ | `mobile_app/lib/widgets/` |
| **TOTAL** | **26** | **✓** | **mobile_app/lib/** |
| TypeScript Files | 10+ | ✗ | Not synced (web-only) |
| Web Directory | N/A | ✗ | Completely untouched |

---

## Dependency Flow

```
                    web/ (Next.js)
                    ├── API Server
                    ├── Database
                    └── Business Logic
                            │
                            │ (HTTP/REST)
                            ▼
                        ┌───────┐
                        │ API   │
                        │ Layer │
                        └───────┘
                            │
           ┌────────────────┴────────────────┐
           │                                  │
           ▼                                  ▼
    ┌────────────┐                   ┌────────────┐
    │  web/      │                   │ mobile_app/│
    │ (Next.js)  │                   │ (Flutter)  │
    ├───────────┬┤                   ├───────────┬┤
    │ app/      ││                   │ lib/      ││
    │ lib/ (TS) ││                   │ lib/ (Dart)││
    │ Public/   ││                   │ android/  ││
    │ Next.js   ││                   │ ios/      ││
    └───────────┴┘                   └───────────┴┘
    
    NEVER MODIFIED              ← SYNCED FROM lib/
    (Protected)                 
```

---

## What Syncs & What Doesn't

### ✅ SYNCS (Dart Files Only)

```
lib/main.dart                     ✓ Synced
lib/models/*.dart                 ✓ Synced
lib/screens/*.dart                ✓ Synced
lib/services/*.dart               ✓ Synced
lib/widgets/*.dart                ✓ Synced
```

### ❌ DOES NOT SYNC (Web/API Code)

```
lib/accountConfig.ts              ✗ Not synced
lib/auth.ts                        ✗ Not synced
lib/chat-*.ts                      ✗ Not synced
lib/cors.ts                        ✗ Not synced
lib/formatters.ts                  ✗ Not synced
lib/prisma.ts                      ✗ Not synced
lib/__tests__/                     ✗ Not synced
lib/__MACOSX/                      ✗ Ignored
```

### 🛡️ PROTECTED (Never Touched)

```
web/                              🛡️ PROTECTED
web/app/                          🛡️ PROTECTED
web/lib/                          🛡️ PROTECTED
web/package.json                  🛡️ PROTECTED
```

---

## Execution Decision Tree

```
                            START
                              │
                              ▼
                    System Running Windows?
                           ╱          ╲
                         YES          NO
                          │            │
                          ▼            ▼
                   Use Python      Use Python
                   or PowerShell   or Bash
                   or Node.js      or Node.js
                          │            │
                          └────┬───────┘
                               │
                               ▼
                   ┌─────────────────────┐
                   │  Run Sync Script    │
                   │  $ [command]        │
                   └─────────────────────┘
                               │
                               ▼
                   ┌─────────────────────┐
                   │  Check Output       │
                   │  26 files synced?   │
                   │  Web untouched?     │
                   └─────────────────────┘
                               │
                      ┌────────┴────────┐
                      │                 │
                    YES                 NO
                      │                 │
                      ▼                 ▼
                   SUCCESS        TROUBLESHOOT
                      │            (See guide)
                      ▼
                   flutter run
```

---

## Timeline & Process

```
Phase 1: PREPARATION
├── Choose sync script (Python recommended)
└── Verify directories exist

Phase 2: EXECUTION
├── Run sync script
├── Copy 26 Dart files
├── Preserve web/ directory
└── Generate report

Phase 3: VERIFICATION
├── Check sync count (26 files)
├── Verify web untouched
├── Validate file timestamps
└── Confirm directory structure

Phase 4: TESTING
├── flutter clean
├── flutter pub get
├── flutter run
└── Manual testing (optional)

Phase 5: COMMIT (OPTIONAL)
├── git add mobile_app/lib/
├── git commit -m "Sync: Web to Mobile"
└── git push origin main
```

---

## Safety Mechanisms

### Before Sync
- ✓ Checks source directory exists
- ✓ Checks target directory accessible
- ✓ Validates file permissions

### During Sync
- ✓ Creates directories as needed
- ✓ Preserves file permissions
- ✓ Maintains directory structure
- ✓ Never touches web/

### After Sync
- ✓ Verifies all 26 files copied
- ✓ Confirms web is untouched
- ✓ Reports detailed summary
- ✓ Provides next steps

---

## Script Comparison

| Feature | Python | Node.js | PowerShell | Bash |
|---------|--------|---------|------------|------|
| Cross-platform | ✓ | ✓ | Windows only | Mac/Linux |
| Recommended | ✓✓✓ | ✓✓ | ✓ | ✓✓ |
| Error handling | Excellent | Good | Good | Good |
| Output colors | ✓ | ✓ | ✓ | ✓ |
| File validation | ✓ | ✓ | ✓ | ✓ |

---

**Visual Guide Created**: 2026-10-20  
**Purpose**: Understand sync architecture  
**Status**: ✅ Complete
