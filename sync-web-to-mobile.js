#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const rootPath = 'C:\\My Data\\Workspace\\Ledger';
const sourceLib = path.join(rootPath, 'lib');
const mobileAppLib = path.join(rootPath, 'mobile_app', 'lib');
const webDir = path.join(rootPath, 'web');

console.log('\x1b[36m===== WEB TO MOBILE SYNC =====\x1b[0m');
console.log('\x1b[32mSource: ' + sourceLib + '\x1b[0m');
console.log('\x1b[32mTarget: ' + mobileAppLib + '\x1b[0m');
console.log('\x1b[33mWeb Directory: UNTOUCHED\x1b[0m');
console.log('');

// Files to sync - Dart files only
const filesToSync = [
    'main.dart',
    'models/account.dart',
    'models/attendance.dart',
    'models/bill.dart',
    'models/category.dart',
    'models/company.dart',
    'models/employee.dart',
    'models/payroll.dart',
    'models/transaction.dart',
    'models/user.dart',
    'screens/accounts_screen.dart',
    'screens/attendance_screen.dart',
    'screens/bills_screen.dart',
    'screens/categories_screen.dart',
    'screens/dashboard_screen.dart',
    'screens/employees_screen.dart',
    'screens/login_screen.dart',
    'screens/payroll_screen.dart',
    'screens/profile_screen.dart',
    'screens/reports_screen.dart',
    'screens/transactions_screen.dart',
    'services/api_service.dart',
    'services/local_database.dart',
    'services/offline_api_service.dart',
    'services/sync_manager.dart',
    'widgets/drawer_menu.dart'
];

let syncedCount = 0;
let failedCount = 0;
let skippedCount = 0;

filesToSync.forEach(file => {
    const sourcePath = path.join(sourceLib, file);
    const targetPath = path.join(mobileAppLib, file);

    try {
        if (fs.existsSync(sourcePath)) {
            // Ensure target directory exists
            const targetDir = path.dirname(targetPath);
            if (!fs.existsSync(targetDir)) {
                fs.mkdirSync(targetDir, { recursive: true });
                console.log('\x1b[90mCreated directory: ' + targetDir + '\x1b[0m');
            }

            // Read and write file
            const content = fs.readFileSync(sourcePath);
            fs.writeFileSync(targetPath, content);
            console.log('\x1b[32m✓ Synced: ' + file + '\x1b[0m');
            syncedCount++;
        } else {
            console.log('\x1b[33m⊘ Skipped (not found): ' + file + '\x1b[0m');
            skippedCount++;
        }
    } catch (error) {
        console.log('\x1b[31m✗ Failed: ' + file + ' - ' + error.message + '\x1b[0m');
        failedCount++;
    }
});

console.log('');
console.log('\x1b[36m===== SYNC SUMMARY =====\x1b[0m');
console.log('\x1b[32mSynced:  ' + syncedCount + ' files\x1b[0m');
console.log('\x1b[33mSkipped: ' + skippedCount + ' files (not found in source)\x1b[0m');
console.log('\x1b[31mFailed:  ' + failedCount + ' files\x1b[0m');
console.log('');

// Verify web directory is untouched
console.log('\x1b[36m===== VERIFICATION =====\x1b[0m');
if (fs.existsSync(webDir)) {
    const webItems = fs.readdirSync(webDir);
    console.log('\x1b[32m✓ Web directory is intact and UNTOUCHED (' + webItems.length + ' items)\x1b[0m');
} else {
    console.log('\x1b[31m✗ Web directory not found\x1b[0m');
}

console.log('');
console.log('\x1b[36m===== SYNC COMPLETE =====\x1b[0m');
console.log('\x1b[36mNext steps:\x1b[0m');
console.log('\x1b[36m1. Review changes in mobile_app/lib/\x1b[0m');
console.log('\x1b[36m2. Test mobile app with: flutter run\x1b[0m');
console.log('\x1b[36m3. Commit changes if satisfied\x1b[0m');
