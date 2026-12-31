#!/usr/bin/env python3
"""
Web to Mobile Sync Script
Syncs all Dart files from root lib/ to mobile_app/lib/
Web directory remains completely untouched.
"""

import os
import shutil
import sys
from pathlib import Path
from datetime import datetime

def print_header(text):
    print(f"\033[36m===== {text} =====\033[0m")

def print_success(text):
    print(f"\033[32m✓ {text}\033[0m")

def print_warning(text):
    print(f"\033[33m⊘ {text}\033[0m")

def print_error(text):
    print(f"\033[31m✗ {text}\033[0m")

def print_info(text):
    print(f"\033[34mℹ {text}\033[0m")

def main():
    # Setup paths
    root_path = Path(__file__).parent.resolve()
    source_lib = root_path / 'lib'
    mobile_app_lib = root_path / 'mobile_app' / 'lib'
    web_dir = root_path / 'web'
    
    print_header("WEB TO MOBILE SYNC")
    print(f"Source: {source_lib}")
    print(f"Target: {mobile_app_lib}")
    print(f"Web Directory: UNTOUCHED")
    print()
    
    # Files to sync
    files_to_sync = [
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
        'widgets/drawer_menu.dart',
    ]
    
    synced_count = 0
    failed_count = 0
    skipped_count = 0
    
    # Sync files
    for file in files_to_sync:
        source_path = source_lib / file
        target_path = mobile_app_lib / file
        
        try:
            if source_path.exists():
                # Create target directory if needed
                target_path.parent.mkdir(parents=True, exist_ok=True)
                
                # Copy file
                shutil.copy2(source_path, target_path)
                print_success(f"Synced: {file}")
                synced_count += 1
            else:
                print_warning(f"Skipped (not found): {file}")
                skipped_count += 1
        except Exception as e:
            print_error(f"Failed: {file} - {str(e)}")
            failed_count += 1
    
    print()
    print_header("SYNC SUMMARY")
    print_success(f"Synced:  {synced_count} files")
    print_warning(f"Skipped: {skipped_count} files (not found in source)")
    print_error(f"Failed:  {failed_count} files")
    print()
    
    # Verification
    print_header("VERIFICATION")
    
    if web_dir.exists():
        web_items = list(web_dir.iterdir())
        print_success(f"Web directory is intact and UNTOUCHED ({len(web_items)} items)")
    else:
        print_error("Web directory not found")
    
    if mobile_app_lib.exists():
        dart_files = list(mobile_app_lib.glob('**/*.dart'))
        print_success(f"Mobile app lib has {len(dart_files)} Dart files")
    
    print()
    print_header("SYNC COMPLETE")
    print("Next steps:")
    print("1. Review changes in mobile_app/lib/")
    print("2. Test mobile app with: flutter run")
    print("3. Commit changes if satisfied")
    print()
    
    # Exit code
    return 0 if failed_count == 0 else 1

if __name__ == '__main__':
    sys.exit(main())
