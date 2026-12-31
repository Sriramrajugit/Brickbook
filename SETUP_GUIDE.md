# Database Setup Guide - SQL Scripts for Ledger Application

## Overview

This directory contains SQL scripts to populate your Ledger database with test data for all key tables. These scripts are organized sequentially and can be run individually or as a complete setup.

## Quick Start

### Option 1: Complete Setup (Recommended for New Database)

Run the complete setup script which creates everything in one transaction:

```bash
# Using psql
psql -d your_database -f scripts/13-complete-setup.sql

# Or using the application
npm run seed  # if configured
```

### Option 2: Step-by-Step Setup

Follow the numbered scripts in order:

```bash
psql -d your_database -f scripts/01-init-company.sql
psql -d your_database -f scripts/02-init-sites.sql
psql -d your_database -f scripts/03-init-users.sql
psql -d your_database -f scripts/04-init-accounts.sql
psql -d your_database -f scripts/05-init-categories.sql
psql -d your_database -f scripts/06-init-employees.sql
psql -d your_database -f scripts/07-init-transactions.sql
psql -d your_database -f scripts/08-init-attendance.sql
psql -d your_database -f scripts/09-init-payroll.sql
psql -d your_database -f scripts/10-init-advances.sql
psql -d your_database -f scripts/11-init-suppliers.sql
psql -d your_database -f scripts/12-init-items.sql
```

## Scripts Description

### 00-reference-queries.sql
**Purpose:** Get IDs and verify data
**Use When:** You need to find company IDs, user IDs, account IDs, etc. for other scripts
**Key Queries:**
- List all companies
- Find specific company details
- Display all users, accounts, categories, employees
- Financial summary and dashboard data

### 01-init-company.sql
**Purpose:** Create a new company
**What It Creates:** Single company record
**Prerequisites:** None
**Key Fields:**
- Company name (unique)
- Package type (FOUNDATION, STRUCTURE, LANDMARK)
- Demo account flag

### 02-init-sites.sql
**Purpose:** Create sites/locations for the company
**What It Creates:** Multiple site records (offices, branches, warehouses)
**Prerequisites:** Company must exist
**Replace in Script:** `COMPANY_ID` with the company ID from step 1

### 03-init-users.sql
**Purpose:** Create users with different roles
**What It Creates:** Admin, Site Manager, and Guest users
**Prerequisites:** Company and Sites must exist
**Replace in Script:**
- `COMPANY_ID`: Company ID
- `SITE_ID`: Site ID for site-based users
**Default Credentials:** password123 (bcrypt hashed)
**Roles:** OWNER, SITE_MANAGER, GUEST

### 04-init-accounts.sql
**Purpose:** Create financial accounts (Cash, Bank, etc.)
**What It Creates:** 6 different account types with budgets
**Prerequisites:** Company and Sites must exist
**Replace in Script:**
- `COMPANY_ID`: Company ID
- `SITE_ID`: Site ID

### 05-init-categories.sql
**Purpose:** Create expense and income categories
**What It Creates:** 22 categories (income and expense)
**Prerequisites:** Company must exist
**Replace in Script:** `COMPANY_ID`: Company ID
**Categories Include:**
- Income: Sales, Services, Interest
- Expenses: Salary, Rent, Utilities, Transport, etc.

### 06-init-employees.sql
**Purpose:** Create employees and contractors
**What It Creates:** 8 employee records (full-time, part-time, contractors)
**Prerequisites:** Company must exist
**Replace in Script:** `COMPANY_ID`: Company ID
**Employee Types:** Full-time, Part-time, Contractor, Supplier

### 07-init-transactions.sql
**Purpose:** Create financial transactions
**What It Creates:** 13 sample transactions (income and expenses)
**Prerequisites:** All above scripts must run first
**Replace in Script:**
- `COMPANY_ID`: Company ID
- `ACCOUNT_ID`: Account ID (for cash-in/out account)
- `CATEGORY_ID`: Category IDs
- `USER_ID`: User ID (creator)
- `SITE_ID`: Site ID
**Transaction Types:** Cash-In (income), Cash-Out (expenses)

### 08-init-attendance.sql
**Purpose:** Create attendance records for employees
**What It Creates:** 20 attendance entries covering 5 employees over 4 days
**Prerequisites:** Company and Employees must exist
**Replace in Script:**
- `COMPANY_ID`: Company ID
- `EMPLOYEE_IDs`: Employee IDs (5, 6, 7, 8 in default setup)
**Status Values:** 1 (Full day), 0.5 (Half day), 0 (Absent)

### 09-init-payroll.sql
**Purpose:** Create payroll records for employees
**What It Creates:** 9 payroll entries for 3 months
**Prerequisites:** Company, Employees, and Accounts must exist
**Replace in Script:**
- `COMPANY_ID`: Company ID
- `EMPLOYEE_IDs`: Employee IDs
- `ACCOUNT_ID`: Account to charge salary against
**Payroll Period:** January to March 2026

### 10-init-advances.sql
**Purpose:** Create salary advances for employees
**What It Creates:** 4 advance payment records
**Prerequisites:** Company and Employees must exist
**Replace in Script:**
- `COMPANY_ID`: Company ID
- `EMPLOYEE_IDs`: Employee IDs
**Advance Types:** Medical, Personal, Wedding, Travel

### 11-init-suppliers.sql
**Purpose:** Create supplier records
**What It Creates:** 5 supplier entries
**Prerequisites:** Company must exist
**Replace in Script:** `COMPANY_ID`: Company ID
**Supplier Types:** Building materials, Electrical, Logistics, Office supplies

### 12-init-items.sql
**Purpose:** Create inventory items/products
**What It Creates:** 10 items across different categories
**Prerequisites:** Company must exist
**Replace in Script:** `COMPANY_ID`: Company ID
**Item Categories:** Building Materials, Steel, Electrical, Stationery

### 13-complete-setup.sql
**Purpose:** Complete database setup in one transaction
**What It Creates:** Company, Site, User, Account, Categories, Employees, Suppliers, Items
**Prerequisites:** None (all-in-one setup)
**Replace in Script:** Company ID defaults to 2
**Use This For:** Fresh database setup or automated testing

## Important Notes

### Company ID References
- In the step-by-step approach, **replace `2` with your actual company ID** throughout all scripts
- Run `00-reference-queries.sql` to find your company ID
- Default example uses Company ID = 2

### Password Hashing
- All user passwords are pre-hashed using bcrypt
- Default password for all test users: `password123`
- Hash used: `$2a$10$rLHVqWDBVn8V3r0Cr8JNmeKf.cT4gN9j/HW9TqL3L8b3u9QOxZmM.`
- To use different password, generate bcrypt hash first

### Database Constraints
- Company names are unique
- User emails are unique
- Category names are unique per company
- Attendance records are unique per (employee, date)
- Site names are unique per company

### Transaction Management
- Complete setup script uses transactions (BEGIN/COMMIT)
- Individual scripts use ON CONFLICT DO NOTHING to handle duplicates
- Safe to run multiple times

## Verification

After running scripts, verify data was created:

```sql
-- See all companies
SELECT id, name, package FROM companies;

-- See company summary
SELECT 
  c.name,
  COUNT(DISTINCT u.id) as users,
  COUNT(DISTINCT e.id) as employees,
  COUNT(DISTINCT a.id) as accounts,
  COUNT(DISTINCT t.id) as transactions
FROM companies c
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN employees e ON c.id = e.company_id
LEFT JOIN accounts a ON c.id = a.company_id
LEFT JOIN transactions t ON c.id = t.company_id
GROUP BY c.id, c.name;

-- See all users for a company
SELECT email, name, role FROM users WHERE company_id = 2;

-- See all transactions
SELECT amount, description, type, date FROM transactions 
WHERE company_id = 2 ORDER BY date DESC;
```

## Common Issues

### ERROR: Company name already exists
- Use a different company name in the script
- Or use ON CONFLICT clause to skip duplicates

### ERROR: Email already in use
- Modify email addresses in the users script
- Or use existing user IDs

### ERROR: Foreign key violation
- Ensure parent records exist first (company before users)
- Run scripts in numerical order

### ID Mismatch
- Use `00-reference-queries.sql` to find actual IDs
- Replace placeholder IDs in scripts
- Use subqueries if needed: `WHERE company_id = (SELECT id FROM companies WHERE name = 'Demo Company')`

## Running via Node.js

If you prefer to run via Node.js:

```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Use prisma client directly instead of raw SQL
const company = await prisma.company.create({
  data: {
    name: 'Demo Company',
    package: 'FOUNDATION'
  }
});
```

## Seed Script Integration

The project includes seed scripts at:
- `prisma/seed.ts` - Basic test user setup
- `seed-database.mts` - Comprehensive data seeding

Run with:
```bash
npm run seed
npx ts-node seed-database.mts
```

## PowerShell Setup Script

For Windows users:
```powershell
.\scripts\setup-db.ps1
```

This provides an interactive menu for:
1. Testing database connection
2. Running complete setup
3. Running individual scripts
4. Displaying reference queries

## Production Considerations

⚠️ **WARNING:** These scripts contain sample data only
- Never run on production databases
- Sample amounts and details are for testing only
- Consider data privacy and compliance
- Use actual business data in production

## Customization

To customize scripts:

1. **Change Company Name:** Edit the company name in each script
2. **Update IDs:** Use reference queries first, then update placeholder IDs
3. **Modify Data:** Edit amounts, dates, descriptions as needed
4. **Add More Records:** Copy and modify INSERT statements
5. **Change Employee Count:** Add/remove employee records

Example customization:
```sql
-- Use this to find the right ID
SELECT id FROM companies WHERE name = 'Your Company Name';

-- Then use subquery to avoid hardcoding IDs
INSERT INTO sites (name, company_id, ...)
VALUES ('Site A', (SELECT id FROM companies WHERE name = 'Your Company Name'), ...)
```

## Support

For issues or questions:
1. Check the error message in the terminal
2. Run verification queries from `00-reference-queries.sql`
3. Ensure all prerequisites are met (parent records exist)
4. Review the custom_instruction for the application

## Next Steps

After data setup:
1. Verify data in `/admin` panel (if OWNER user)
2. Test transactions page at `/transactions`
3. Check employee records at `/employees`
4. Review attendance at `/attendance`
5. Check payroll at `/payroll`

## Related Documentation

- See `ADMIN_PANEL_GUIDE.md` for customer onboarding
- See `PACKAGE_SELECTION_GUIDE.md` for package features
- See `AUTH-SETUP.md` for authentication configuration
- See `ER-DIAGRAM.md` for database schema details
