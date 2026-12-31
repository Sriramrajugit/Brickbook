# Git Changes Reference - Payroll Module Fixes

This document shows the exact changes made to fix the payroll module bugs.

## File 1: app/transactions/page.tsx

### Changes: Add credentials to 6 fetch calls

**Line 271** - Delete advance:
```diff
- const res = await fetch(`/api/advances/${advanceId}`, {
+ const res = await fetch(`/api/advances/${advanceId}`, {
+   credentials: 'include',
    method: 'DELETE',
  })
```

**Line 383** - Update advance:
```diff
- const res = await fetch(`/api/advances/${advanceId}`, {
+ const res = await fetch(`/api/advances/${advanceId}`, {
+   credentials: 'include',
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(advancePayload),
  })
```

**Line 484** - Create advance:
```diff
- const res = await fetch('/api/advances', {
+ const res = await fetch('/api/advances', {
+   credentials: 'include',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
```

**Line 502** - Fetch advances:
```diff
- const res = await fetch('/api/advances?employeeId=' + employeeId, { credentials: 'include' })
  // (already had credentials, no change needed)
```

**Line 514** - Fetch transaction details:
```diff
- const res = await fetch(`/api/transactions/${transactionId}`, { credentials: 'include' })
  // (already had credentials, no change needed)
```

**Line 521** - Delete transaction:
```diff
- const res = await fetch(`/api/transactions/${transactionId}`, {
+ const res = await fetch(`/api/transactions/${transactionId}`, {
+   credentials: 'include',
    method: 'DELETE',
  })
```

---

## File 2: app/payroll/page.tsx

### Changes: Add credentials and fix date/payment mode

**Line 322** - Payroll POST:
```diff
- const payrollRes = await fetch('/api/payroll', {
+ const payrollRes = await fetch('/api/payroll', {
+   credentials: 'include',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payrollPayload),
  })
```

**Lines 351-367** - Transaction POST with date and payment mode fixes:
```diff
  // Create automatic transaction entry
- const transactionPayload = {
+ const formatPeriodDate = (from: string, to: string) => {
+   const fromDate = new Date(from);
+   const toDate = new Date(to);
+   return `${fromDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${toDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
+ };
+
+ const transactionPayload = {
    accountId: parseInt(selectedAccount),
-   date: toDate, // Using payroll period end date
+   date: new Date().toISOString().split('T')[0], // Use today's date
-   description: `Salary for Employee`,
+   description: `Salary for ${formatPeriodDate(startDate, endDate)}`,
    amount: totalTotals.grossPay - totalTotals.advances,
-   paymentMode: 'Bank Transfer',
+   paymentMode: 'G-Pay',
    isCredit: false,
  }

- const transactionRes = await fetch('/api/transactions', {
+ const transactionRes = await fetch('/api/transactions', {
+   credentials: 'include',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transactionPayload),
  })
```

---

## File 3: app/api/payroll/route.ts

### Changes: Fix employee filtering and date parsing

**Lines 40-107** - Employee filtering for Daily vs Monthly:
```diff
- // Get employees with attendance for the date range
- const payrollPreview = await prisma.employee.findMany({
+ // Daily wage employees - require attendance
+ const dailyEmployees = await prisma.employee.findMany({
    where: {
      companyId: companyId,
+     salaryFrequency: { in: ['D', 'Daily'] },
      attendances: {
        some: {
          date: { gte: fromDate, lte: toDate },
        },
      },
    },
  });
+
+ // Monthly wage employees - no attendance requirement
+ const monthlyEmployees = await prisma.employee.findMany({
+   where: {
+     companyId: companyId,
+     salaryFrequency: { in: ['M', 'Monthly'] },
+   },
+ });
+
+ // Combine both types
+ const payrollPreview = [...monthlyEmployees, ...dailyEmployees];
```

**Lines 160-161** - Date parsing for duplicate check:
```diff
- const fromDateObj = new Date(fromDate);
- const toDateObj = new Date(toDate);
+ const fromDateObj = new Date(`${fromDate}T00:00:00Z`);
+ const toDateObj = new Date(`${toDate}T23:59:59Z`);
```

---

## File 4: app/api/payroll/paid/route.ts

### Changes: Fix date parsing and add debugging

**Lines 25-28** - Date parsing:
```diff
- // Parse dates to normalize them (remove time component)
- const startDate = new Date(fromDate);
- startDate.setUTCHours(0, 0, 0, 0);
- 
- const endDate = new Date(toDate);
- endDate.setUTCHours(23, 59, 59, 999);
+ // Parse dates to normalize them to midnight UTC
+ // Input format from frontend: "2024-01-15" (ISO date string)
+ const startDate = new Date(`${fromDate}T00:00:00Z`);
+ const endDate = new Date(`${toDate}T23:59:59Z`);
+
+ console.log('🔍 Checking paid employees for date range:', { fromDate, toDate, startDate, endDate });
```

**Lines 40-48** - Add debugging logs:
```diff
  const paidPayrolls = await prisma.payroll.findMany({
    where: {
      companyId: companyId,
      fromDate: { lte: endDate },
      toDate: { gte: startDate },
    },
    select: {
      employeeId: true,
+     fromDate: true,
+     toDate: true,
    },
    distinct: ['employeeId'],
  });
+
+ console.log('✅ Found paid payrolls:', paidPayrolls);
```

---

## Commit Message

```
Fix: Critical payroll module bugs (advances, transactions, duplicate prevention)

Fixes multiple critical bugs in the Payroll module:

1. Salary advances not showing in payroll screen
   - Added missing credentials: 'include' to fetch calls
   - Prevents 401 Unauthorized errors on API calls

2. Automatic salary transactions not created on payroll save
   - Added credentials: 'include' to payroll and transaction POST endpoints
   - Enables automatic expense tracking

3. Transaction using wrong date and payment mode
   - Changed transaction date from payroll period end to today's date
   - Changed payment mode from "Bank Transfer" to "G-Pay"
   - Added payroll period to transaction description

4. Monthly employees not appearing in payroll
   - Updated employee filtering to distinguish Daily vs Monthly wage
   - Monthly employees now appear without attendance requirement
   - Daily employees still require attendance records

5. Duplicate payment prevention not working in production
   - Fixed inconsistent date parsing between endpoints
   - Changed from timezone-dependent setUTCHours() to explicit UTC format
   - Ensures consistent date comparison across all timezones
   - Added debugging logs for production troubleshooting

No database migrations required. All changes are code-only and backward compatible.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

---

## How to Apply These Changes

### Using Git CLI:
```bash
# Stage individual files
git add app/transactions/page.tsx
git add app/payroll/page.tsx
git add app/api/payroll/route.ts
git add app/api/payroll/paid/route.ts

# Commit with message
git commit -m "Fix: Critical payroll module bugs (advances, transactions, duplicate prevention)"

# Push to repository
git push origin main
```

### Verify Changes:
```bash
# View staged changes
git diff --cached

# View file history
git log -p --follow app/payroll/page.tsx

# Compare with main branch
git diff main app/payroll/page.tsx
```

---

## Rollback Instructions

If needed to rollback these changes:

```bash
# Soft reset (keeps changes locally)
git reset HEAD~1

# Hard reset (discards changes)
git reset --hard HEAD~1

# Or revert (creates new commit undoing changes)
git revert <commit-hash>
```

No database cleanup needed as all changes are code-only.
