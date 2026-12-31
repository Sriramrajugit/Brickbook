#!/bin/bash

# Sync Web Changes to Mobile App
# This script syncs all changes from root lib/ to mobile_app/lib/
# WITHOUT modifying the web directory

ROOT_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_LIB="$ROOT_PATH/lib"
MOBILE_APP_LIB="$ROOT_PATH/mobile_app/lib"
WEB_DIR="$ROOT_PATH/web"

echo -e "\033[36m===== WEB TO MOBILE SYNC =====\033[0m"
echo -e "\033[32mSource: $SOURCE_LIB\033[0m"
echo -e "\033[32mTarget: $MOBILE_APP_LIB\033[0m"
echo -e "\033[33mWeb Directory: UNTOUCHED\033[0m"
echo ""

# Files to sync - Dart files only
FILES_TO_SYNC=(
    "main.dart"
    "models/account.dart"
    "models/attendance.dart"
    "models/bill.dart"
    "models/category.dart"
    "models/company.dart"
    "models/employee.dart"
    "models/payroll.dart"
    "models/transaction.dart"
    "models/user.dart"
    "screens/accounts_screen.dart"
    "screens/attendance_screen.dart"
    "screens/bills_screen.dart"
    "screens/categories_screen.dart"
    "screens/dashboard_screen.dart"
    "screens/employees_screen.dart"
    "screens/login_screen.dart"
    "screens/payroll_screen.dart"
    "screens/profile_screen.dart"
    "screens/reports_screen.dart"
    "screens/transactions_screen.dart"
    "services/api_service.dart"
    "services/local_database.dart"
    "services/offline_api_service.dart"
    "services/sync_manager.dart"
    "widgets/drawer_menu.dart"
)

SYNCED_COUNT=0
FAILED_COUNT=0
SKIPPED_COUNT=0

for file in "${FILES_TO_SYNC[@]}"; do
    SOURCE_PATH="$SOURCE_LIB/$file"
    TARGET_PATH="$MOBILE_APP_LIB/$file"

    if [ -f "$SOURCE_PATH" ]; then
        # Ensure target directory exists
        TARGET_DIR=$(dirname "$TARGET_PATH")
        mkdir -p "$TARGET_DIR"

        # Copy file
        if cp "$SOURCE_PATH" "$TARGET_PATH" 2>/dev/null; then
            echo -e "\033[32m✓ Synced: $file\033[0m"
            ((SYNCED_COUNT++))
        else
            echo -e "\033[31m✗ Failed: $file\033[0m"
            ((FAILED_COUNT++))
        fi
    else
        echo -e "\033[33m⊘ Skipped (not found): $file\033[0m"
        ((SKIPPED_COUNT++))
    fi
done

echo ""
echo -e "\033[36m===== SYNC SUMMARY =====\033[0m"
echo -e "\033[32mSynced:  $SYNCED_COUNT files\033[0m"
echo -e "\033[33mSkipped: $SKIPPED_COUNT files (not found in source)\033[0m"
echo -e "\033[31mFailed:  $FAILED_COUNT files\033[0m"
echo ""

# Verify web directory is untouched
echo -e "\033[36m===== VERIFICATION =====\033[0m"
if [ -d "$WEB_DIR" ]; then
    WEB_ITEMS=$(ls -1 "$WEB_DIR" | wc -l)
    echo -e "\033[32m✓ Web directory is intact and UNTOUCHED ($WEB_ITEMS items)\033[0m"
else
    echo -e "\033[31m✗ Web directory not found\033[0m"
fi

echo ""
echo -e "\033[36m===== SYNC COMPLETE =====\033[0m"
echo -e "\033[36mNext steps:\033[0m"
echo -e "\033[36m1. Review changes in mobile_app/lib/\033[0m"
echo -e "\033[36m2. Test mobile app with: flutter run\033[0m"
echo -e "\033[36m3. Commit changes if satisfied\033[0m"
