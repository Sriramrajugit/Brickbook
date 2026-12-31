@echo off
REM Clean seed script for Windows
cd /d "C:\My Data\Workspace\Ledger"

echo ====================================
echo Running: npm run seed:local
echo ====================================
call npm run seed:local

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ SUCCESS! Test data seeded.
    echo.
    echo Next steps:
    echo 1. Start dev server: npm run dev
    echo 2. Login with: admin@test.com / admin
    echo 3. Test mobile: flutter run
    echo.
) else (
    echo.
    echo ❌ ERROR! Seed failed.
    echo.
)

pause
