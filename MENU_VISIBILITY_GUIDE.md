# Menu Item Visibility Guide - Bills & Invoices, Audit & Admin Panel

## Overview

Three advanced menu items in the Brickbook navigation are feature-gated and only appear when specific conditions are met:

1. **Bills & Invoices** - Requires STRUCTURE package or higher
2. **Audit Trail** - OWNER role only, from Brickbook.in company
3. **Admin Panel** - OWNER role only, from Brickbook.in company

---

## 1. Bills & Invoices Menu

### Requirements
- Company package must be **STRUCTURE** or **LANDMARK**
- User must be authenticated

### Where it's Displayed
**Navigation** ([app/components/Navigation.tsx](../app/components/Navigation.tsx), lines 60-63):
```typescript
...(user?.company && hasModuleAccess(user.company.package, 'Bills & Invoices') ? [
  { href: '/bills', label: 'Bills & Invoices' },
] : []),
```

### How to Enable

#### Option A: Update Database (Fastest)
```sql
UPDATE "Company" 
SET package = 'STRUCTURE' 
WHERE name = 'Brickbook.in';
```

#### Option B: Use Prisma Studio
```bash
npx prisma studio
```
1. Navigate to `Company` table
2. Find "Brickbook.in"
3. Change `package` field from `FOUNDATION` to `STRUCTURE`
4. Save and reload the page

### Verification
1. Open browser DevTools → Network tab
2. Refresh page
3. Find the `/api/auth/me` request
4. Check the response - should include:
```json
{
  "user": {
    "id": 1,
    "email": "owner@brickbook.in",
    "company": {
      "id": 1,
      "name": "Brickbook.in",
      "package": "STRUCTURE"  // ← Must be STRUCTURE or LANDMARK
    }
  }
}
```

---

## 2. Audit Trail Menu

### Requirements
- User role must be **OWNER**
- User's company name must be **"Brickbook.in"**
- User must be authenticated

### Where it's Displayed
**Navigation** ([app/components/Navigation.tsx](../app/components/Navigation.tsx), lines 74-77):
```typescript
...(user?.role === 'OWNER' && user?.company?.name === 'Brickbook.in' ? [
  { href: '/audit', label: 'Audit Trail' },
  { href: '/admin', label: 'Admin Panel' }
] : []),
```

### How to Enable

1. **Verify user role is OWNER:**
```sql
SELECT id, email, role, companyId 
FROM "User" 
WHERE email = 'owner@brickbook.in';
```

2. **Verify company name is "Brickbook.in":**
```sql
SELECT id, name 
FROM "Company" 
WHERE id = 1;
```

3. **Verify relationship - user's companyId matches Brickbook.in's id:**
```sql
-- Both should return the same id
SELECT id FROM "Company" WHERE name = 'Brickbook.in';
SELECT companyId FROM "User" WHERE email = 'owner@brickbook.in';
```

4. **If user role is not OWNER, update it:**
```sql
UPDATE "User" 
SET role = 'OWNER' 
WHERE email = 'owner@brickbook.in';
```

### Verification
1. Open browser DevTools → Network tab
2. Refresh page
3. Find the `/api/auth/me` request
4. Check the response - should include:
```json
{
  "user": {
    "id": 1,
    "email": "owner@brickbook.in",
    "role": "OWNER",  // ← Must be OWNER
    "company": {
      "id": 1,
      "name": "Brickbook.in",  // ← Must be exactly "Brickbook.in"
      "package": "STRUCTURE"
    }
  }
}
```

---

## 3. Admin Panel Menu

### Requirements
- Same as Audit Trail
- User role must be **OWNER**
- User's company name must be **"Brickbook.in"**
- User must be authenticated

### Where it's Displayed
**Navigation** ([app/components/Navigation.tsx](../app/components/Navigation.tsx), lines 74-77):
```typescript
...(user?.role === 'OWNER' && user?.company?.name === 'Brickbook.in' ? [
  { href: '/audit', label: 'Audit Trail' },
  { href: '/admin', label: 'Admin Panel' }
] : []),
```

### How to Enable
Same as **Audit Trail** - see section above.

---

## Complete Setup Checklist

Use this checklist to ensure everything is configured correctly:

```sql
-- 1. Verify Brickbook.in company exists and has correct package
SELECT id, name, package FROM "Company" WHERE name = 'Brickbook.in';
-- Expected: id=1, name='Brickbook.in', package='STRUCTURE'

-- 2. Verify owner user exists with correct role and company
SELECT id, email, role, companyId FROM "User" WHERE email = 'owner@brickbook.in';
-- Expected: role='OWNER', companyId=1

-- 3. If Brickbook.in company needs package upgrade
UPDATE "Company" SET package = 'STRUCTURE' WHERE name = 'Brickbook.in';

-- 4. If owner user needs role update
UPDATE "User" SET role = 'OWNER' WHERE email = 'owner@brickbook.in';

-- 5. If owner user needs company assignment
UPDATE "User" SET companyId = 1 WHERE email = 'owner@brickbook.in';
```

---

## Troubleshooting

### Bills & Invoices not showing?
- Check: Is `user.company.package` === 'STRUCTURE' or 'LANDMARK'?
- Try: `npx prisma generate` (regenerate Prisma client)
- Try: Clear cookies and hard refresh (Ctrl+Shift+R)

### Audit Trail / Admin Panel not showing?
- Check: Is `user.role` === 'OWNER'?
- Check: Is `user.company.name` === 'Brickbook.in' (exact match)?
- Check: Is `user.companyId` pointing to the Brickbook.in company?
- Try: Clear cookies and hard refresh (Ctrl+Shift+R)

### Changes not appearing after DB update?
1. Clear browser cache/cookies
2. Hard refresh (Ctrl+Shift+R)
3. Or open in incognito/private window
4. If still not working, check `/api/auth/me` response in DevTools

### `/api/auth/me` returns company: null?
- User's `companyId` in DB doesn't match any company
- Or the Prisma relationship is not loading
- Try: `npx prisma generate` to regenerate Prisma client
- Verify: `SELECT companyId FROM "User" WHERE email = 'owner@brickbook.in';`

---

## Related Files

- **Navigation Component:** [app/components/Navigation.tsx](../app/components/Navigation.tsx)
- **Package Module Definition:** [lib/packageModules.ts](../lib/packageModules.ts)
- **Authentication:** [lib/auth.ts](../lib/auth.ts)
- **Auth ME Endpoint:** [app/api/auth/me/route.ts](../app/api/auth/me/route.ts)
- **Admin Panel:** [app/admin/page.tsx](../app/admin/page.tsx)
- **Database Schema:** [prisma/schema.prisma](../prisma/schema.prisma)

---

## Package Tiers

| Package | Bills & Invoices | Audit | Admin Panel | Other Features |
|---------|-----------------|-------|------------|-----------------|
| FOUNDATION | ❌ | ❌ | ❌ | Dashboard, Transactions, Attendance, Payroll, Reports, Masters |
| STRUCTURE | ✅ | ✅ | ✅ | Foundation + Import Data |
| LANDMARK | ✅ | ✅ | ✅ | Structure + BOQ, Future Modules |

---

## Code Implementation Details

### How Package Access is Checked

File: [lib/packageModules.ts](../lib/packageModules.ts)

```typescript
export function hasModuleAccess(packageName: CustomerPackage, moduleName: string): boolean {
  if (!packageName) return false
  const modules = PACKAGE_MODULES[packageName]
  if (!modules) return false
  return modules.includes(moduleName)
}

export const PACKAGE_MODULES: Record<CustomerPackage, string[]> = {
  STRUCTURE: [
    'Dashboard',
    'Transactions',
    'Attendance',
    'Payroll',
    'Reports',
    'Accounts',
    'Categories',
    'Employees',
    'Partners',
    'Users',
    'Bills & Invoices',  // ← Here
    'Import Data',
  ],
  // ... other packages
}
```

### How User Data is Fetched

File: [lib/auth.ts](../lib/auth.ts)

```typescript
const user = await prisma.user.findUnique({
  where: { id: decoded.userId },
  select: { 
    id: true, 
    email: true, 
    name: true, 
    role: true, 
    companyId: true, 
    siteId: true,
    company: {
      select: { id: true, name: true, package: true }  // ← Includes package
    }
  }
});
```

---

## Local vs Production Differences

Common reason for differences between local and production:

| Aspect | Local | Production |
|--------|-------|-----------|
| **Brickbook.in package** | May be FOUNDATION | Should be STRUCTURE |
| **User companyId** | May not be set correctly | Correctly set to company ID |
| **Prisma client** | May need regeneration | Auto-generated in CI/CD |
| **Node processes** | May lock files (EPERM error) | Clean environment |

**Local Fix:**
```bash
# 1. Kill all Node processes
taskkill /F /IM node.exe

# 2. Regenerate Prisma
npx prisma generate

# 3. Update DB
npx prisma studio

# 4. Restart dev server
npm run dev
```

---

Last Updated: 2026-10-25
