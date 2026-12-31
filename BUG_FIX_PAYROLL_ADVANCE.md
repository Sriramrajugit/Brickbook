# Bug Fix: Salary Advances Not Showing in Payroll Screen

## Issue Description
When a user paid a salary advance for an employee through the Transactions page (by selecting Category = "Salary Advance"), the advance was not appearing in the Payroll Advance screen - it displayed blank instead.

## Root Cause
All fetch requests to `/api/advances` endpoint in [app/transactions/page.tsx](./app/transactions/page.tsx) were **missing the `credentials: 'include'` option**.

This meant:
1. When creating a salary advance transaction, the fetch request was made without authentication cookies
2. The backend's `getCurrentUser()` call would receive `null` because the auth token cookie was not sent
3. The API would return a 401 Unauthorized error, but it was caught and silently ignored
4. The Advance record was never actually created in the database
5. When viewing the Payroll screen, there were no advances to display

## Files Changed
- **[app/transactions/page.tsx](./app/transactions/page.tsx)**

## Changes Made
Added `credentials: 'include'` to all 6 fetch calls to `/api/advances` endpoint:

### 1. Line 271 - Fetch advances when loading edit mode
```javascript
// BEFORE
const advancesRes = await fetch('/api/advances');

// AFTER
const advancesRes = await fetch('/api/advances', { credentials: 'include' });
```

### 2. Line 484 - Fetch advances before saving new/updated salary advance
```javascript
// BEFORE
const advancesRes = await fetch('/api/advances');

// AFTER
const advancesRes = await fetch('/api/advances', { credentials: 'include' });
```

### 3. Line 383 - Delete advance when deleting transaction
```javascript
// BEFORE
await fetch('/api/advances', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id: matchingAdvance.id }),
});

// AFTER
await fetch('/api/advances', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ id: matchingAdvance.id }),
});
```

### 4. Line 502 - Delete old advance in edit mode
```javascript
// BEFORE
await fetch('/api/advances', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id: oldAdvance.id }),
});

// AFTER
await fetch('/api/advances', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ id: oldAdvance.id }),
});
```

### 5. Line 514 - Post new advance in edit mode
```javascript
// BEFORE
await fetch('/api/advances', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({...}),
});

// AFTER
await fetch('/api/advances', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({...}),
});
```

### 6. Line 521 - Post new advance in create mode
```javascript
// BEFORE
await fetch('/api/advances', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({...}),
});

// AFTER
await fetch('/api/advances', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({...}),
});
```

## Why This Fix Works
- The `credentials: 'include'` option in the Fetch API tells the browser to include cookies (including auth tokens stored in httpOnly cookies) with the request
- This ensures the backend can authenticate the user via `getCurrentUser()` 
- With proper authentication, the API correctly:
  - Validates the user and their companyId
  - Creates/updates/deletes Advance records with the correct companyId
  - Allows the Payroll screen to fetch and display the advances

## Testing
To verify the fix:
1. Login to the application
2. Create a new Salary Advance transaction with an employee
3. Go to the Payroll screen
4. Select the date range that includes the advance date
5. The employee's "Total Advances" should now display the advance amount instead of blank

## Related Components
- **Transactions Page:** [app/transactions/page.tsx](./app/transactions/page.tsx) - Creates/updates/deletes salary advances
- **Advances API:** [app/api/advances/route.ts](./app/api/advances/route.ts) - Backend endpoint for advance CRUD operations
- **Payroll Page:** [app/payroll/page.tsx](./app/payroll/page.tsx) - Displays payroll preview including advances
- **Payroll API:** [app/api/payroll/route.ts](./app/api/payroll/route.ts) - Calculates total advances for each employee

## Impact
- **Scope:** Payroll module
- **Severity:** High - Users could not track salary advances
- **Regression Risk:** Low - Only adds missing authentication to existing endpoints
