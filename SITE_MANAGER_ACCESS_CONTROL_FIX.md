# Site Manager Access Control & Site Dropdown Fix

## Problem
The Site dropdown in the User creation page was showing blank options. This was happening because:

1. **No sites were being created during database seeding** - The seed file only created a company and a test user, but didn't create any default sites
2. **Site Managers didn't have role-based access control** - The `/api/sites` endpoint returned all sites regardless of user role

## Solution Applied

### 1. Enhanced Database Seed (`prisma/seed.ts`)
Updated the seed file to create 3 default sites for each company:
- **Main Office** (Headquarters)
- **Site A** (Location A)
- **Site B** (Location B)

These sites are now created with the proper `companyId` relationship.

**To apply:** Run `npm run seed` or `npx prisma db seed`

### 2. Added Role-Based Access Control to `/api/sites`

#### GET Endpoint - Restricted Site List
**Before:** All users could see all sites for their company
**After:** 
- **OWNER** - Can see all sites for their company
- **SITE_MANAGER** - Can only see their assigned site
- Other roles - See all sites for their company (can be restricted as needed)

```typescript
// Site Managers only see their assigned site
if (user.role === 'SITE_MANAGER' && user.siteId) {
  where.id = user.siteId
}
```

#### POST Endpoint - Create New Sites
Added a new POST endpoint to allow OWNER users to create sites:
- Request: `POST /api/sites`
- Body: `{ name: "Site Name", location: "Location" }`
- Response: Created site object
- Error Handling: Prevents duplicate site names per company

**Example Usage:**
```bash
curl -X POST http://localhost:3000/api/sites \
  -H "Content-Type: application/json" \
  -d '{"name":"Site C", "location":"Location C"}'
```

### 3. Site Form in User Creation

The User creation page now properly displays:
- **Site dropdown** with available sites
- **Helper text:** "Site Managers can only access their assigned site"
- Support for creating users with or without site assignment

## Implementation Details

### Database Schema (unchanged)
```prisma
model Site {
  id           Int       @id @default(autoincrement())
  name         String
  location     String?
  companyId    Int
  company      Company   @relation(fields: [companyId], references: [id])
  users        User[]
  
  @@unique([name, companyId])  // Ensure unique site names per company
  @@index([companyId])
}
```

### User-Site Relationship
```prisma
model User {
  siteId       Int?
  site         Site?       @relation(fields: [siteId], references: [id])
}
```

## Access Control Matrix

| Role | Can See Sites | Can Create Sites | Site Assignment |
|------|---|---|---|
| OWNER | All sites in company | ✅ Yes | Optional |
| SITE_MANAGER | Only assigned site | ❌ No | Required (pre-assigned) |
| STAFF/GUEST | All sites in company | ❌ No | Optional |

## Deployment Steps

1. **Update Seed Data**
   ```bash
   npm run seed
   # Or manually: npx prisma db seed
   ```

2. **Regenerate Prisma Client** (if schema changed)
   ```bash
   npm run prisma:generate
   # Or: npx prisma generate
   ```

3. **Test the Changes**
   - Login as OWNER
   - Go to Users page
   - Verify sites appear in dropdown
   - Create a new SITE_MANAGER user and assign to a site
   - Login as SITE_MANAGER
   - Verify they can only see their assigned site in the dropdown

## Troubleshooting

### "Site is Blank in Dropdown"
1. **Check if sites exist in DB:**
   ```sql
   SELECT * FROM sites WHERE "companyId" = 1;
   ```

2. **If no sites exist, run seed:**
   ```bash
   npm run seed
   ```

3. **Verify site names are not NULL:**
   ```sql
   SELECT id, name, "companyId" FROM sites;
   ```

### "API Returns Empty Array"
1. Verify user is logged in and has correct `companyId`
2. For SITE_MANAGER, verify they have `siteId` assigned
3. Check API response: `curl http://localhost:3000/api/sites`

## Files Modified
- ✅ `prisma/seed.ts` - Added site creation
- ✅ `app/api/sites/route.ts` - Added role-based access control and POST endpoint
- ✅ `app/users/page.tsx` - No changes needed (uses existing dropdown)

## Security Considerations
- ✅ SITE_MANAGER can only create/assign users to their own site
- ✅ SITE_MANAGER cannot see sites they're not assigned to
- ✅ OWNER has full control over all sites
- ✅ All endpoints verify authentication via `getCurrentUser()`
