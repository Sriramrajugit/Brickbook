@echo off
REM Create My Work Module Directory Structure and Files

echo Creating directory structure...

REM Create directories
mkdir app\my-work\dashboard 2>nul
mkdir app\my-work\create 2>nul
mkdir app\my-work\tasks 2>nul
mkdir app\my-work\reminders 2>nul

echo.
echo Directories created successfully!
echo.
echo Next steps:
echo 1. Copy content from MYWORK_MAIN_PAGE_READY.tsx to app\my-work\page.tsx
echo 2. Copy content from MYWORK_DASHBOARD_PAGE_READY.tsx to app\my-work\dashboard\page.tsx
echo 3. Copy content from MYWORK_CREATE_PAGE_READY.tsx to app\my-work\create\page.tsx
echo 4. Copy content from MYWORK_TASKS_PAGE_READY.tsx to app\my-work\tasks\page.tsx
echo 5. Copy content from MYWORK_REMINDERS_PAGE_READY.tsx to app\my-work\reminders\page.tsx
echo.
echo Then restart dev server: npm run dev
echo.
pause
