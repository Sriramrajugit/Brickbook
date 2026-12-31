@echo off
REM Database sync and seed setup for Windows

echo ====================================
echo 1. Syncing database schema...
echo ====================================
cd /d "C:\My Data\Workspace\Ledger"

REM Run migrations to sync database with current schema
npx prisma migrate deploy

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ⚠️ Migration failed. Trying db push (dev mode)...
    npx prisma db push --skip-generate
    
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ❌ Database sync failed!
        pause
        exit /b 1
    )
)

echo.
echo ====================================
echo 2. Seeding test data...
echo ====================================

call npm run seed:local

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ SUCCESS!
    echo.
    echo Test data has been added to your database.
    echo.
    echo 📝 Login credentials: admin@test.com / admin
    echo.
    echo Next steps:
    echo 1. Start dev server: npm run dev
    echo 2. Navigate to: http://localhost:3000
    echo 3. Login with test credentials
    echo 4. Test mobile: cd mobile_app && flutter run
    echo.
) else (
    echo.
    echo ❌ Seeding failed!
    echo.
)

pause
