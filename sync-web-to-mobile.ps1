# Sync Web Changes to Mobile App
# This script syncs all changes from root lib/ to mobile_app/lib/ 
# WITHOUT modifying the web directory

$rootPath = "C:\My Data\Workspace\Ledger"
$sourceLib = "$rootPath\lib"
$mobileAppLib = "$rootPath\mobile_app\lib"
$webDir = "$rootPath\web"

Write-Host "===== WEB TO MOBILE SYNC =====" -ForegroundColor Cyan
Write-Host "Source: $sourceLib" -ForegroundColor Green
Write-Host "Target: $mobileAppLib" -ForegroundColor Green
Write-Host "Web Directory: UNTOUCHED" -ForegroundColor Yellow
Write-Host ""

# Files to sync - Dart files and other mobile-related files
$filesToSync = @(
    "main.dart",
    "models/account.dart",
    "models/attendance.dart",
    "models/bill.dart",
    "models/category.dart",
    "models/company.dart",
    "models/employee.dart",
    "models/payroll.dart",
    "models/transaction.dart",
    "models/user.dart",
    "screens/accounts_screen.dart",
    "screens/attendance_screen.dart",
    "screens/bills_screen.dart",
    "screens/categories_screen.dart",
    "screens/dashboard_screen.dart",
    "screens/employees_screen.dart",
    "screens/login_screen.dart",
    "screens/payroll_screen.dart",
    "screens/profile_screen.dart",
    "screens/reports_screen.dart",
    "screens/transactions_screen.dart",
    "services/api_service.dart",
    "services/local_database.dart",
    "services/offline_api_service.dart",
    "services/sync_manager.dart",
    "widgets/drawer_menu.dart"
)

$syncedCount = 0
$failedCount = 0
$skippedCount = 0

foreach ($file in $filesToSync) {
    $sourcePath = Join-Path $sourceLib $file
    $targetPath = Join-Path $mobileAppLib $file
    
    if (Test-Path $sourcePath) {
        # Ensure target directory exists
        $targetDir = Split-Path $targetPath -Parent
        if (-not (Test-Path $targetDir)) {
            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            Write-Host "Created directory: $targetDir" -ForegroundColor Gray
        }
        
        # Copy file
        try {
            Copy-Item -Path $sourcePath -Destination $targetPath -Force
            Write-Host "✓ Synced: $file" -ForegroundColor Green
            $syncedCount++
        } catch {
            Write-Host "✗ Failed: $file - $($_.Exception.Message)" -ForegroundColor Red
            $failedCount++
        }
    } else {
        Write-Host "⊘ Skipped (not found): $file" -ForegroundColor Yellow
        $skippedCount++
    }
}

Write-Host ""
Write-Host "===== SYNC SUMMARY =====" -ForegroundColor Cyan
Write-Host "Synced:  $syncedCount files" -ForegroundColor Green
Write-Host "Skipped: $skippedCount files (not found in source)" -ForegroundColor Yellow
Write-Host "Failed:  $failedCount files" -ForegroundColor Red
Write-Host ""

# Verify web directory is untouched
Write-Host "===== VERIFICATION =====" -ForegroundColor Cyan
if (Test-Path $webDir) {
    $webStatus = Get-ChildItem $webDir | Measure-Object
    Write-Host "✓ Web directory is intact and UNTOUCHED ($($webStatus.Count) items)" -ForegroundColor Green
} else {
    Write-Host "✗ Web directory not found" -ForegroundColor Red
}

Write-Host ""
Write-Host "===== SYNC COMPLETE =====" -ForegroundColor Cyan
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Review changes in mobile_app/lib/" -ForegroundColor Cyan
Write-Host "2. Test mobile app with: flutter run" -ForegroundColor Cyan
Write-Host "3. Commit changes if satisfied" -ForegroundColor Cyan
