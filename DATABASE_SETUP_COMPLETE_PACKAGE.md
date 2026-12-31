# Database and Customer Onboarding - Complete Solution Package

## 📋 Overview

This package provides **complete solutions** for managing your Ledger database, particularly for adding new customers and populating all key tables with test data.

## 🎯 Quick Start (Choose Your Approach)

### For Adding a New Customer Quickly

**If the UI form is not working:**

```bash
# Option 1: Use the API directly (Recommended)
curl -X POST http://localhost:3000/api/admin/companies \
  -H "Content-Type: application/json" \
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

**Option 2: Use SQL scripts**
```bash
psql -d your_database -f scripts/13-complete-setup.sql
```

**Option 3: Use Node.js seed**
```bash
npx ts-node seed-complete.ts
```

---

## 📁 Files Provided

### SQL Scripts (in `scripts/` directory)

| File | Purpose | Use When |
|------|---------|----------|
| `00-reference-queries.sql` | Get IDs and verify data | Need company/user/account IDs |
| `01-init-company.sql` | Create company | Starting new customer |
| `02-init-sites.sql` | Create office locations | Need multiple sites |
| `03-init-users.sql` | Create user accounts | Need admin/managers/guests |
| `04-init-accounts.sql` | Create financial accounts | Setup cash/bank accounts |
| `05-init-categories.sql` | Create expense categories | Setup transaction categories |
| `06-init-employees.sql` | Create employee records | Add staff members |
| `07-init-transactions.sql` | Create transactions | Add sample financial records |
| `08-init-attendance.sql` | Create attendance records | Track employee attendance |
| `09-init-payroll.sql` | Create payroll records | Process salary payments |
| `10-init-advances.sql` | Create salary advances | Manage employee advances |
| `11-init-suppliers.sql` | Create supplier records | Add vendor information |
| `12-init-items.sql` | Create inventory items | Manage products/materials |
| `13-complete-setup.sql` | All-in-one setup | Complete fresh database setup |

### Documentation Files

| File | Content |
|------|---------|
| `SETUP_GUIDE.md` | Detailed guide for all SQL scripts |
| `CUSTOMER_ONBOARDING_QUICK_START.md` | Quick reference for adding customers |
| `ADMIN_PANEL_GUIDE.md` | Admin panel features and usage |
| `PACKAGE_SELECTION_GUIDE.md` | Customer package information |
| `ER-DIAGRAM.md` | Database schema and relationships |

### Code Files

| File | Purpose |
|------|---------|
| `seed-complete.ts` | Node.js script to seed database |
| `scripts/setup-db.ps1` | Interactive PowerShell setup script |

---

## 🗂️ Database Structure (Key Tables)

### Core Tables
- **companies** - Customer companies
- **sites** - Office locations per company
- **users** - User accounts and access control
- **accounts** - Financial accounts (Cash, Bank, etc.)

### Operational Tables
- **employees** - Employee and partner records
- **attendance** - Daily attendance tracking
- **payroll** - Salary payment records
- **advances** - Salary advances to employees

### Financial Tables
- **transactions** - Income/expense records
- **categories** - Transaction categorization
- **partner_bills** - Vendor bill tracking
- **partner_bill_payments** - Bill payment records

### Supply Chain Tables
- **suppliers** - Vendor information
- **items** - Products and materials
- **purchase_orders** - Purchase requisitions
- **purchase_order_items** - Line items in POs
- **goods_received_notes** - GRN records
- **goods_received_note_items** - Received items

### Audit Tables
- **audit_logs** - System audit trail
- **purchase_order_audits** - PO change tracking

---

## 🚀 Usage Scenarios

### Scenario 1: Add One New Customer via UI
1. Log in as OWNER (Brickbook.in admin)
2. Go to `/admin` → "Add Customer"
3. Fill form with company details
4. Select package (FOUNDATION, STRUCTURE, or LANDMARK)
5. Submit

**If UI doesn't work:** Use Method 2 or 3 from Quick Start

### Scenario 2: Populate Database with Test Data
1. Run complete setup:
   ```bash
   psql -d your_database -f scripts/13-complete-setup.sql
   ```
2. Or use seed script:
   ```bash
   npx ts-node seed-complete.ts
   ```

### Scenario 3: Add Customer + Full Data (Employees, Transactions, etc.)
1. Run complete setup script (creates company + base data)
2. Then run individual scripts for additional data:
   ```bash
   psql -d your_database -f scripts/07-init-transactions.sql
   psql -d your_database -f scripts/08-init-attendance.sql
   psql -d your_database -f scripts/09-init-payroll.sql
   ```

### Scenario 4: Setup Multiple Customers at Once
1. Modify SQL scripts to use different company names and IDs
2. Run each setup script for each customer
3. Or create a custom script that loops through multiple customers

---

## 🔧 Configuration & Customization

### Modify SQL Scripts
1. Edit company name: Change `'Demo Company'` to your company name
2. Edit user emails: Change `'admin@democompany.com'` to actual emails
3. Edit budget amounts: Change `500000` to desired budget
4. Edit employee details: Modify names, salaries, emails
5. Edit transaction amounts: Adjust for realistic data

### Modify Node.js Seed
Edit `seed-complete.ts`:
- Change company name in Step 1
- Modify user credentials in Step 3
- Adjust salary amounts in Step 6
- Change transaction amounts in Step 7

---

## ✅ Verification Checklist

After running scripts, verify:

```sql
-- 1. Company created
SELECT id, name, package FROM companies;

-- 2. Users created
SELECT id, email, role FROM users WHERE company_id = 2;

-- 3. Accounts created
SELECT id, name, type, budget FROM accounts WHERE company_id = 2;

-- 4. Categories created (should be 10+ default categories)
SELECT COUNT(*) as category_count FROM categories WHERE company_id = 2;

-- 5. Employees created
SELECT id, name, salary FROM employees WHERE company_id = 2;

-- 6. Transactions created
SELECT COUNT(*) as transaction_count FROM transactions WHERE company_id = 2;

-- 7. Full summary
SELECT 
  c.name as company,
  COUNT(DISTINCT u.id) as user_count,
  COUNT(DISTINCT a.id) as account_count,
  COUNT(DISTINCT e.id) as employee_count,
  COUNT(DISTINCT t.id) as transaction_count
FROM companies c
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN accounts a ON c.id = a.company_id
LEFT JOIN employees e ON c.id = e.company_id
LEFT JOIN transactions t ON c.id = t.company_id
WHERE c.id = 2
GROUP BY c.id, c.name;
```

---

## 🔐 Default Credentials

After running seed scripts:

| Field | Value |
|-------|-------|
| **Email** | admin@democompany.com |
| **Password** | password123 |
| **Role** | OWNER |

---

## 📊 Data Summary (Complete Setup)

The `13-complete-setup.sql` creates:

- ✅ 1 Company
- ✅ 1 Site
- ✅ 1 Admin User
- ✅ 3 Accounts
- ✅ 8 Categories
- ✅ 3 Employees
- ✅ 2 Suppliers
- ✅ 2 Items

The `seed-complete.ts` creates the same plus more with relationships.

---

## 🐛 Troubleshooting

### "Cannot connect to database"
```
✅ Solution:
1. Check .env file has DATABASE_URL
2. Verify PostgreSQL is running
3. Test: psql -d your_database -c "SELECT 1"
```

### "Company name already exists"
```
✅ Solution: Use different company name in script
```

### "Email already in use"
```
✅ Solution: Use different email addresses
```

### "Foreign key violation"
```
✅ Solution: Run scripts in order (company first, then users, etc.)
```

### Admin page shows "Not Authorized"
```
✅ Solution:
1. Log in as OWNER user
2. Must be from Brickbook.in company
3. Check user role in database
```

### Form doesn't submit
```
✅ Solutions:
1. Check browser console (F12) for errors
2. Check network tab for API response
3. Verify authentication cookie
4. Try API directly with cURL
```

---

## 📱 Testing the Application

After data setup:

1. **Log In**
   ```
   URL: http://localhost:3000/login
   Email: admin@democompany.com
   Password: password123
   ```

2. **View Dashboard**
   - Navigate to home page
   - Should show company data

3. **Check Each Module**
   - Transactions: `/transactions`
   - Employees: `/employees`
   - Attendance: `/attendance`
   - Payroll: `/payroll`
   - Accounts: `/accounts`
   - Reports: `/reports`

4. **Admin Panel** (if OWNER)
   - Go to `/admin`
   - View all customers
   - Add new customer

---

## 🎓 Learning Path

1. **Start Here:** `CUSTOMER_ONBOARDING_QUICK_START.md`
2. **SQL Scripts:** `SETUP_GUIDE.md`
3. **Features:** `ADMIN_PANEL_GUIDE.md`
4. **Packages:** `PACKAGE_SELECTION_GUIDE.md`
5. **Database:** `ER-DIAGRAM.md`

---

## 🔗 Key Files Reference

```
Ledger/
├── scripts/
│   ├── 00-reference-queries.sql
│   ├── 01-init-company.sql
│   ├── 02-init-sites.sql
│   ├── 03-init-users.sql
│   ├── 04-init-accounts.sql
│   ├── 05-init-categories.sql
│   ├── 06-init-employees.sql
│   ├── 07-init-transactions.sql
│   ├── 08-init-attendance.sql
│   ├── 09-init-payroll.sql
│   ├── 10-init-advances.sql
│   ├── 11-init-suppliers.sql
│   ├── 12-init-items.sql
│   ├── 13-complete-setup.sql
│   └── setup-db.ps1
├── seed-complete.ts
├── SETUP_GUIDE.md
├── CUSTOMER_ONBOARDING_QUICK_START.md
├── ADMIN_PANEL_GUIDE.md
├── PACKAGE_SELECTION_GUIDE.md
├── ER-DIAGRAM.md
├── app/
│   ├── admin/page.tsx (Admin Panel)
│   └── api/admin/companies/route.ts (API Endpoint)
└── prisma/
    ├── schema.prisma (Database Schema)
    └── seed.ts (Existing seed script)
```

---

## 🎯 Next Steps

1. **Choose Your Method:**
   - Via UI: See `ADMIN_PANEL_GUIDE.md`
   - Via API: See `CUSTOMER_ONBOARDING_QUICK_START.md`
   - Via SQL: See `SETUP_GUIDE.md`
   - Via Code: Run `npx ts-node seed-complete.ts`

2. **Run the Setup:**
   - Execute the appropriate script/command

3. **Verify Results:**
   - Run verification queries from `00-reference-queries.sql`

4. **Test the Application:**
   - Log in with provided credentials
   - Navigate through modules
   - Create sample transactions

5. **For Issues:**
   - Check troubleshooting section above
   - Review relevant documentation
   - Check application logs

---

## 📞 Support Resources

- **Quick Reference:** `CUSTOMER_ONBOARDING_QUICK_START.md`
- **SQL Scripts Guide:** `SETUP_GUIDE.md`
- **Admin Features:** `ADMIN_PANEL_GUIDE.md`
- **Database Schema:** `ER-DIAGRAM.md`
- **Packages Info:** `PACKAGE_SELECTION_GUIDE.md`

---

## ✨ Summary

You now have **4 complete methods** to add customers and populate your database:

1. **UI Form** (if working)
2. **API Call** (direct HTTP)
3. **SQL Scripts** (database)
4. **Node.js Seed** (programmatic)

Choose the method that works best for your situation. All methods create the same end result.

**Happy onboarding! 🚀**
