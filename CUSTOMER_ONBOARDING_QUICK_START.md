# Customer Onboarding Quick Start Guide

## Problem Summary

The frontend for adding a new customer is not working. This guide provides SQL scripts and alternative methods to onboard customers.

## Solution Overview

There are **3 ways** to add a new customer:

1. **Via Admin UI** (Requires Frontend Fix)
2. **Via API** (Direct HTTP Request)
3. **Via SQL Scripts** (Direct Database)
4. **Via Node.js Seed** (Programmatic)

---

## Method 1: Via API (Recommended if Frontend is Broken)

If the frontend form is not working, use the API directly with cURL or Postman.

### Prerequisites
- Application must be running: `npm run dev`
- Must be logged in as OWNER from Brickbook.in

### Using cURL

```bash
curl -X POST http://localhost:3000/api/admin/companies \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=YOUR_JWT_TOKEN" \
  -d '{
    "companyName": "New Customer ABC",
    "ownerEmail": "owner@abc.com",
    "ownerName": "John Doe",
    "ownerPassword": "securepassword123",
    "mainAccountBudget": "500000",
    "selectedPackage": "FOUNDATION",
    "isDemo": false
  }'
```

### Using JavaScript/Node.js

```javascript
const response = await fetch('http://localhost:3000/api/admin/companies', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include',
  body: JSON.stringify({
    companyName: 'New Customer ABC',
    ownerEmail: 'owner@abc.com',
    ownerName: 'John Doe',
    ownerPassword: 'securepassword123',
    mainAccountBudget: '500000',
    selectedPackage: 'FOUNDATION',
    isDemo: false,
  }),
});

const result = await response.json();
console.log(result);
```

### Expected Response (Success)

```json
{
  "message": "Customer onboarded successfully",
  "data": {
    "companyId": 5,
    "companyName": "New Customer ABC",
    "accessLevel": "FOUNDATION",
    "isDemoAccount": false,
    "ownerId": 42,
    "ownerEmail": "owner@abc.com",
    "siteId": 15,
    "accountId": 23
  }
}
```

---

## Method 2: Via SQL Scripts

### Quick Setup (All Tables at Once)

```bash
psql -d your_database -f scripts/13-complete-setup.sql
```

### Step-by-Step Setup

```bash
# 1. Create company
psql -d your_database -f scripts/01-init-company.sql

# 2. Create sites
psql -d your_database -f scripts/02-init-sites.sql

# 3. Create users
psql -d your_database -f scripts/03-init-users.sql

# 4. Create accounts
psql -d your_database -f scripts/04-init-accounts.sql

# 5. Create categories
psql -d your_database -f scripts/05-init-categories.sql

# 6. Create employees
psql -d your_database -f scripts/06-init-employees.sql

# 7. Add more data (optional)
psql -d your_database -f scripts/07-init-transactions.sql
psql -d your_database -f scripts/08-init-attendance.sql
psql -d your_database -f scripts/09-init-payroll.sql
```

### Direct SQL Command

```sql
-- Connect to your database first
psql -d your_database

-- Then paste this SQL:

BEGIN;

-- Create Company
INSERT INTO companies (name, package, is_demo_account, audit_retention_days)
VALUES ('Customer XYZ', 'FOUNDATION', false, 365)
ON CONFLICT (name) DO NOTHING;

-- Create Site
INSERT INTO sites (name, location, company_id)
VALUES ('Main Office', 'Headquarters', 2);

-- Create Owner User (password: bcrypt hash of 'admin123')
INSERT INTO users (email, name, password, role, company_id, status)
VALUES ('owner@xyz.com', 'John Doe', '$2a$10$rLHVqWDBVn8V3r0Cr8JNmeKf.cT4gN9j/HW9TqL3L8b3u9QOxZmM.', 'OWNER', 2, 'Active');

-- Create Main Account
INSERT INTO accounts (name, type, budget, company_id)
VALUES ('Main Account', 'General', 500000, 2);

-- Create Default Categories
INSERT INTO categories (name, description, company_id)
VALUES 
  ('Salary', 'Employee salaries', 2),
  ('Rent', 'Rent payments', 2),
  ('Utilities', 'Utilities', 2),
  ('Material', 'Materials', 2),
  ('Transport', 'Transportation', 2),
  ('Supplies', 'Supplies', 2),
  ('Sales Income', 'Sales revenue', 2),
  ('Other', 'Other expenses', 2);

COMMIT;
```

---

## Method 3: Via Node.js Seed Script

```bash
# Install dependencies if needed
npm install

# Run the seed script
npx ts-node seed-complete.ts
```

This creates a complete demo company with:
- Company: Demo Company
- 2 Sites: Main Office, Branch Office
- 3 Users: Admin, Manager, Guest
- 3 Accounts: Cash, Bank, Petty Cash
- 10 Categories: Income & Expense
- 3 Employees
- 3 Transactions
- 2 Suppliers
- 2 Items

**Login credentials after seeding:**
- Email: `admin@democompany.com`
- Password: `password123`

---

## Method 4: Interactive Setup Script

For Windows (PowerShell):
```powershell
.\scripts\setup-db.ps1
```

This provides an interactive menu to:
1. Test database connection
2. Run complete setup
3. Run individual scripts
4. Display reference queries

---

## Troubleshooting

### "Company name already exists"
**Error:** Company with that name already exists
**Solution:** Use a different company name or delete the existing one

### "Email already in use"
**Error:** User with that email already exists
**Solution:** Use a different email address

### "Foreign key violation"
**Error:** Parent record doesn't exist
**Solution:** Ensure company/site/account exists before creating dependent records

### "Authentication failed"
**Error:** Not logged in as OWNER
**Solution:** 
- Log in as OWNER user (Brickbook.in admin)
- Get valid JWT token
- Include it in API request

### Database Connection Failed
**Solution:**
1. Check `.env` file has valid `DATABASE_URL`
2. Ensure PostgreSQL is running
3. Test connection: `psql -d your_database -c "SELECT 1"`

---

## Package Types

When onboarding, choose the appropriate package:

### FOUNDATION
- Dashboard
- Transactions
- Attendance
- Payroll
- Reports
- Masters (Accounts, Categories, Employees, Users)

### STRUCTURE
- Everything in FOUNDATION +
- Bills & Invoices
- Import Data

### LANDMARK
- Everything in STRUCTURE +
- BOQ
- Future Modules

### DEMO
- Time-limited trial (30 days)
- Full feature access
- Auto-expires after 30 days

---

## What Gets Created Automatically

When you onboard a customer, the system automatically creates:

✅ **Company Record**
- Unique company name
- Selected package tier
- Demo flag and expiry (if applicable)

✅ **Main Site**
- Default site "Main Office"
- Location: "Headquarters"

✅ **Owner User**
- Email: As provided
- Password: Hashed and secure
- Role: OWNER
- Full system access

✅ **Main Account**
- Budget: As specified (default: ₹100,000)
- Type: General
- Linked to main site

✅ **Default Categories** (10 categories)
- Capital
- Salary
- Salary Advance
- Rent
- Utilities
- Transport
- Food & Tea
- Repairs
- Supplies
- Other

---

## Verification

After creating a customer, verify the setup:

```sql
-- See new company
SELECT * FROM companies WHERE name = 'Customer XYZ';

-- See all users for company
SELECT id, email, name, role FROM users WHERE company_id = 2;

-- See accounts
SELECT id, name, type, budget FROM accounts WHERE company_id = 2;

-- See categories
SELECT id, name, description FROM categories WHERE company_id = 2;

-- Summary dashboard
SELECT 
  c.name, c.package,
  COUNT(DISTINCT u.id) as users,
  COUNT(DISTINCT a.id) as accounts,
  COUNT(DISTINCT cat.id) as categories
FROM companies c
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN accounts a ON c.id = a.company_id
LEFT JOIN categories cat ON c.id = cat.company_id
WHERE c.id = 2
GROUP BY c.id, c.name, c.package;
```

---

## Next Steps After Onboarding

1. **Login** with the owner credentials
2. **Create Employees** at `/employees`
3. **Add Accounts** at `/accounts` (if needed)
4. **Record Transactions** at `/transactions`
5. **Track Attendance** at `/attendance`
6. **Process Payroll** at `/payroll`
7. **View Reports** at `/reports`

---

## Frontend Issue Investigation

If the UI form still doesn't work:

1. **Check Browser Console** for errors
   - Open DevTools (F12)
   - Check Network tab for API request status
   - Check Console tab for JavaScript errors

2. **Check API Response**
   - Use browser DevTools Network tab
   - Look at Response tab of the API call
   - Check for error messages

3. **Common Frontend Issues:**
   - Form validation failing
   - API endpoint URL incorrect
   - Authentication cookie missing
   - CORS error
   - Form field mismatch

4. **Check Application Logs**
   - Look at server console: `npm run dev`
   - Check for error messages
   - Look for database connection issues

5. **Restart Application**
   ```bash
   # Stop the dev server (Ctrl+C)
   # Clear cache
   npm run clean
   # Restart
   npm run dev
   ```

---

## Related Files

- **API Endpoint:** `app/api/admin/companies/route.ts`
- **Admin Page:** `app/admin/page.tsx`
- **SQL Scripts:** `scripts/01-*.sql` through `scripts/13-complete-setup.sql`
- **Seed Script:** `seed-complete.ts`
- **Full Guide:** `SETUP_GUIDE.md`
- **Admin Panel Guide:** `ADMIN_PANEL_GUIDE.md`

---

## Support

For detailed information, see:
- `SETUP_GUIDE.md` - Complete SQL script documentation
- `ADMIN_PANEL_GUIDE.md` - Admin panel features
- `PACKAGE_SELECTION_GUIDE.md` - Package information
- `ER-DIAGRAM.md` - Database schema
