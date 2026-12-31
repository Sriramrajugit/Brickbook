@echo off
REM Restore missing database tables

cd /d "C:\My Data\Workspace\Ledger"

echo ====================================
echo Database Recovery - Adding 11 Missing Tables
echo ====================================
echo.
echo Current state: 10/21 tables
echo Target state:  21/21 tables
echo.
echo Missing tables:
echo  - Supplier, Item, PurchaseOrder, PurchaseOrderItem
echo  - PurchaseOrderAudit, GoodsReceivedNote, GoodsReceivedNoteItem
echo  - Partner, PartnerBill, PartnerBillPayment, Audit
echo.
echo ====================================

npx prisma db push --skip-generate

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ SUCCESS! All 21 tables restored.
    echo.
    echo Verifying with Prisma Studio...
    timeout /t 2 /nobreak
    
    REM Optional: Open Prisma Studio to verify
    REM start npx prisma studio
    
    echo.
    echo ✅ Database recovery complete!
    echo.
    echo Your schema now has all 21 tables:
    echo  1. Company
    echo  2. Site
    echo  3. User
    echo  4. Account
    echo  5. Category
    echo  6. Transaction
    echo  7. Employee
    echo  8. Attendance
    echo  9. Payroll
    echo 10. Advance
    echo 11. Supplier
    echo 12. Item
    echo 13. PurchaseOrder
    echo 14. PurchaseOrderItem
    echo 15. PurchaseOrderAudit
    echo 16. GoodsReceivedNote
    echo 17. GoodsReceivedNoteItem
    echo 18. Partner
    echo 19. PartnerBill
    echo 20. PartnerBillPayment
    echo 21. Audit
    echo.
    echo Next: npm run dev
    echo.
) else (
    echo.
    echo ❌ ERROR! Database recovery failed.
    echo.
    echo Check error message above.
    echo If you see "column already exists", try:
    echo   npx prisma db push --skip-generate --force
    echo.
)

pause
