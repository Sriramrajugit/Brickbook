# Quick Fix Guide: Site Manager Access Control

## The Issue
- ❌ Site dropdown showing blank/empty options in User creation page
- ❌ Site names not visible in the User creation form
- ❌ Site Managers don't have proper access control

## Root Cause
1. **No sites exist in the database** - Seed file wasn't creating default sites
2. **API wasn't checking user role** - All users could see all sites

## Solution - 3 Easy Steps

### Step 1: Run Database Seed (Creates Default Sites)
```bash
npm run seed:local
# OR
npx prisma db seed
```

This creates 3 default sites:
- Main Office (Headquarters)
- Site A (Location A)
- Site B (Location B)

**Expected Output:**
```
✅ Sites created: ['Main Office', 'Site A', 'Site B']
✅ Test user created!
```

### Step 2: Verify Sites Were Created
Run the diagnostic script:
```bash
node diagnose-sites.mjs
```

**Expected Output:**
```
✅ Sites:
   Found: 3
   - Main Office (ID: 1, Company: 1, Users: 0)
   - Site A (ID: 2, Company: 1, Users: 0)
   - Site B (ID: 3, Company: 1, Users: 0)
```

### Step 3: Test the Feature
1. Start the dev server: `npm run dev`
2. Login with: 
   - Email: `admin@test.com`
   - Password: `admin`
3. Go to "Users" page
4. Create a new user and check the **Site Assignment** dropdown
5. Sites should now show: `No specific site`, `Main Office`, `Site A`, `Site B`

## Role-Based Access Control

### OWNER Users
- ✅ Can see all sites for their company
- ✅ Can create new sites via API
- ✅ Can assign users to any site
- ✅ Can assign Site Managers

**Example:** Create a SITE_MANAGER user
1. Go to Users page
2. Create new user with:
   - Email: `manager@example.com`
   - Name: `Site A Manager`
   - Role: `SITE_MANAGER`
   - Site: `Site A`
   - Password: `any_password`

### SITE_MANAGER Users
- ✅ Can only see their assigned site
- ✅ Cannot create/see other sites
- ✅ Cannot create new sites
- ✅ Can manage users assigned to their site

**Example:** Login as SITE_MANAGER
1. Logout from OWNER
2. Login with Site Manager credentials
3. Go to Users page
4. Site dropdown will only show their assigned site (e.g., "Site A")

### STAFF/GUEST Users
- ✅ Can see all sites for company (optional site assignment)
- ❌ Cannot create sites
- ❌ Cannot create users (depends on other permissions)

## API Usage

### Get Available Sites
```bash
# For OWNER: Returns all sites
# For SITE_MANAGER: Returns only their assigned site
curl -X GET http://localhost:3000/api/sites \
  -H "Cookie: auth-token=<JWT_TOKEN>"
```

### Create a New Site (OWNER only)
```bash
curl -X POST http://localhost:3000/api/sites \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=<JWT_TOKEN>" \
  -d '{
    "name": "Site C",
    "location": "Location C"
  }'
```

## Troubleshooting

### "Still showing blank dropdown"
1. Check if sites exist:
   ```bash
   node diagnose-sites.mjs
   ```

2. If no sites found, run seed:
   ```bash
   npm run seed:local
   ```

3. Clear browser cache:
   - Open DevTools (F12)
   - Go to Application > Cookies
   - Delete `auth-token` cookie
   - Refresh page

### "Only seeing one site (as SITE_MANAGER)"
✅ This is correct behavior! Site Managers should only see their assigned site.

### "Getting API error when creating site"
1. Make sure you're logged in as OWNER
2. Check Network tab (F12) for error details
3. Verify site name doesn't already exist for this company

## Files Changed
- ✅ `prisma/seed.ts` - Now creates 3 default sites
- ✅ `app/api/sites/route.ts` - Added role-based access control
- ✅ `app/users/page.tsx` - Improved error logging

## Next Steps

1. **Run seed:** `npm run seed:local`
2. **Verify setup:** `node diagnose-sites.mjs`
3. **Start dev server:** `npm run dev`
4. **Test:** Login and check User > Site Assignment dropdown
5. **Create test users:** Try creating SITE_MANAGER and STAFF users

## Questions?
Check these files for more details:
- [SITE_MANAGER_ACCESS_CONTROL_FIX.md](./SITE_MANAGER_ACCESS_CONTROL_FIX.md) - Full technical details
- [app/api/sites/route.ts](./app/api/sites/route.ts) - API implementation
- [prisma/seed.ts](./prisma/seed.ts) - Seed data creation

---

**Summary:**
✅ Sites now have proper names in the dropdown
✅ Site Managers can only access their assigned site
✅ OWNER users can manage all sites and assign users
✅ Access control is enforced at API level (secure)
