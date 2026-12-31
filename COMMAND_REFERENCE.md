# Command Reference - Exact Usage Examples

## 🎯 Add a New Customer (Fastest Way)

### Method 1: Using cURL (Recommended if UI is Broken)

```bash
# First, get your JWT token from login
# Then use it in this command:

curl -X POST http://localhost:3000/api/admin/companies \
  -H "Content-Type: application/json" \
  -H "Cookie: auth-token=YOUR_JWT_TOKEN" \
  -d '{
    "companyName": "ABC Construction Ltd",
    "ownerEmail": "owner@abc.com",
    "ownerName": "Rajesh Kumar",
    "ownerPassword": "SecurePass123",
    "mainAccountBudget": "500000",
    "selectedPackage": "FOUNDATION",
    "isDemo": false
  }'
```

**Expected Success Response:**
```json
{
  "message": "Customer onboarded successfully",
  "data": {
    "companyId": 5,
    "companyName": "ABC Construction Ltd",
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

### Method 2: Using Postman

1. **Create new POST request**
   - URL: `http://localhost:3000/api/admin/companies`
   - Method: POST

2. **Headers:**
   - `Content-Type: application/json`
   - `Cookie: auth-token=YOUR_JWT_TOKEN`

3. **Body (Raw JSON):**
   ```json
   {
     "companyName": "XYZ Developers",
     "ownerEmail": "cto@xyz.com",
     "ownerName": "Priya Singh",
     "ownerPassword": "DevPass456",
     "mainAccountBudget": "750000",
     "selectedPackage": "STRUCTURE",
     "isDemo": false
   }
   ```

4. **Send and check response**

---

## 📊 Setup Database with SQL

### Method 1: Complete Setup (All at Once)

```bash
# Using psql
psql -d your_database_name -f scripts/13-complete-setup.sql

# Or with connection string
psql postgresql://user:password@localhost:5432/database_name -f scripts/13-complete-setup.sql
```

**What gets created:**
- 1 Company (Demo Company)
- 1 Site (Head Office)
- 3 Users (Admin, Manager, Guest)
- 3 Accounts (Cash, Bank, Petty Cash)
- 8 Categories
- 3 Employees
- 2 Suppliers
- 2 Items

---

### Method 2: Step-by-Step Setup

```bash
# Step 1: Create company
psql -d your_database_name -f scripts/01-init-company.sql

# Step 2: Create sites
psql -d your_database_name -f scripts/02-init-sites.sql

# Step 3: Create users
psql -d your_database_name -f scripts/03-init-users.sql

# Step 4: Create accounts
psql -d your_database_name -f scripts/04-init-accounts.sql

# Step 5: Create categories
psql -d your_database_name -f scripts/05-init-categories.sql

# Step 6: Create employees
psql -d your_database_name -f scripts/06-init-employees.sql

# Optional: Add more data
psql -d your_database_name -f scripts/07-init-transactions.sql
psql -d your_database_name -f scripts/08-init-attendance.sql
psql -d your_database_name -f scripts/09-init-payroll.sql
psql -d your_database_name -f scripts/10-init-advances.sql
psql -d your_database_name -f scripts/11-init-suppliers.sql
psql -d your_database_name -f scripts/12-init-items.sql
```

---

### Method 3: Direct SQL (Copy-Paste in psql)

```bash
# Connect to database
psql -d your_database_name

# Then paste this SQL:
```

```sql
BEGIN;

-- Create Company
INSERT INTO companies (name, package, is_demo_account)
VALUES ('My Company', 'FOUNDATION', false);

-- Create Site
INSERT INTO sites (name, location, company_id)
VALUES ('Main Office', 'Mumbai', 2);

-- Create Admin User (password: 'admin123')
INSERT INTO users (email, name, password, role, company_id, status)
VALUES ('admin@mycompany.com', 'Admin User', 
  '$2a$10$rLHVqWDBVn8V3r0Cr8JNmeKf.cT4gN9j/HW9TqL3L8b3u9QOxZmM.',
  'OWNER', 2, 'Active');

-- Create Main Account
INSERT INTO accounts (name, type, budget, company_id)
VALUES ('Main Account', 'General', 500000, 2);

-- Create Categories
INSERT INTO categories (name, description, company_id)
VALUES 
  ('Salary', 'Employee salaries', 2),
  ('Rent', 'Rent payments', 2),
  ('Utilities', 'Utilities expenses', 2),
  ('Material', 'Raw materials', 2),
  ('Transport', 'Transportation costs', 2),
  ('Supplies', 'Office supplies', 2),
  ('Sales Income', 'Sales revenue', 2),
  ('Other', 'Other expenses', 2);

COMMIT;
```

---

## 💻 Setup Database with Node.js

```bash
# Install dependencies
npm install

# Run seed script
npx ts-node seed-complete.ts

# Output:
# ✅ Company created: Demo Company (ID: 2)
# ✅ Created 2 sites
# ✅ Created 3 users
# ✅ Created 3 accounts
# ✅ Created 10 categories
# ✅ Created 3 employees
# ✅ Created 3 transactions
# ✅ Created 2 suppliers
# ✅ Created 2 items

# After this, login with:
# Email: admin@democompany.com
# Password: password123
```

---

## 🔍 Verify Database Setup

```bash
# Connect to database
psql -d your_database_name

# Run verification queries
```

```sql
-- See all companies
SELECT id, name, package FROM companies;

-- See specific company details
SELECT id, name, package, created_at FROM companies WHERE id = 2;

-- See users for a company
SELECT id, email, name, role FROM users WHERE company_id = 2;

-- See accounts for a company
SELECT id, name, type, budget FROM accounts WHERE company_id = 2;

-- See categories
SELECT id, name, description FROM categories WHERE company_id = 2 ORDER BY name;

-- See employees
SELECT id, name, email, salary FROM employees WHERE company_id = 2;

-- See all transactions with descriptions
SELECT id, amount, description, type, date FROM transactions 
WHERE company_id = 2 ORDER BY date DESC;

-- Count everything
SELECT 
  c.name, c.package,
  COUNT(DISTINCT u.id) as users,
  COUNT(DISTINCT a.id) as accounts,
  COUNT(DISTINCT cat.id) as categories,
  COUNT(DISTINCT e.id) as employees,
  COUNT(DISTINCT t.id) as transactions
FROM companies c
LEFT JOIN users u ON c.id = u.company_id
LEFT JOIN accounts a ON c.id = a.company_id
LEFT JOIN categories cat ON c.id = cat.company_id
LEFT JOIN employees e ON c.id = e.company_id
LEFT JOIN transactions t ON c.id = t.company_id
WHERE c.id = 2
GROUP BY c.id, c.name, c.package;
```

---

## 🪟 Windows PowerShell Setup

```powershell
# Navigate to project directory
cd C:\My Data\Workspace\Ledger

# Run interactive setup script
.\scripts\setup-db.ps1

# Select option from menu:
# 1. Test Database Connection
# 2. Run Complete Setup
# 3. Run Individual Scripts
# 4. Display Reference Queries
# 5. Exit
```

---

## 🌐 Application URLs

```
# Main application
http://localhost:3000

# Login page
http://localhost:3000/login

# Admin panel (OWNER only)
http://localhost:3000/admin

# Transactions page
http://localhost:3000/transactions

# Employees page
http://localhost:3000/employees

# Attendance page
http://localhost:3000/attendance

# Payroll page
http://localhost:3000/payroll

# Accounts page
http://localhost:3000/accounts
```

---

## 🚀 Start Application

```bash
# Install dependencies (first time only)
npm install

# Start development server
npm run dev

# Server will run on:
# http://localhost:3000 or http://0.0.0.0:3000

# Stop server: Ctrl+C
```

---

## 🔗 Get JWT Token for API Calls

### Step 1: Get JWT from Login API

```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "admin"
  }' \
  -c cookies.txt

# This saves the auth-token cookie to cookies.txt
```

### Step 2: Use Token in Subsequent Requests

```bash
curl -X GET http://localhost:3000/api/admin/companies \
  -b cookies.txt

# Or use the token directly
curl -X GET http://localhost:3000/api/admin/companies \
  -H "Cookie: auth-token=YOUR_TOKEN"
```

---

## 📝 Package Selection for Onboarding

```bash
# FOUNDATION Package (Most Common)
"selectedPackage": "FOUNDATION"

# STRUCTURE Package (Advanced)
"selectedPackage": "STRUCTURE"

# LANDMARK Package (Premium)
"selectedPackage": "LANDMARK"

# DEMO Package (Trial - 30 days)
"isDemo": true  # This overrides selectedPackage
```

---

## 🔐 Generate Password Hash

If you need to create a user with a specific password:

```bash
# Using Node.js
node -e "require('bcryptjs').hash('your_password', 10).then(h => console.log(h))"

# Using Node REPL
node
> const bcrypt = require('bcryptjs');
> bcrypt.hashSync('your_password', 10);
> .exit
```

Then use the hash in your INSERT statement:

```sql
INSERT INTO users (email, name, password, role, company_id)
VALUES ('newuser@company.com', 'New User', 
  'PASTE_HASH_HERE', 'GUEST', 2);
```

---

## 🧹 Clean Database for Fresh Start

```bash
# CAREFUL: This deletes all data!
# Only use on development database

psql -d your_database_name -c "
  TRUNCATE TABLE purchase_order_audits CASCADE;
  TRUNCATE TABLE goods_received_note_items CASCADE;
  TRUNCATE TABLE goods_received_notes CASCADE;
  TRUNCATE TABLE purchase_order_items CASCADE;
  TRUNCATE TABLE purchase_orders CASCADE;
  TRUNCATE TABLE partner_bill_payments CASCADE;
  TRUNCATE TABLE partner_bills CASCADE;
  TRUNCATE TABLE partner_bills CASCADE;
  TRUNCATE TABLE advances CASCADE;
  TRUNCATE TABLE payrolls CASCADE;
  TRUNCATE TABLE attendances CASCADE;
  TRUNCATE TABLE transactions CASCADE;
  TRUNCATE TABLE employees CASCADE;
  TRUNCATE TABLE items CASCADE;
  TRUNCATE TABLE supplier_item CASCADE;
  TRUNCATE TABLE suppliers CASCADE;
  TRUNCATE TABLE categories CASCADE;
  TRUNCATE TABLE accounts CASCADE;
  TRUNCATE TABLE audits CASCADE;
  TRUNCATE TABLE users CASCADE;
  TRUNCATE TABLE sites CASCADE;
  TRUNCATE TABLE companies CASCADE;
"
```

Then run setup scripts again.

---

## ⚙️ Environment Setup

```bash
# Copy example env
cp .env.example .env

# Edit .env with your values
# DATABASE_URL=postgresql://user:password@localhost:5432/ledger_db
# JWT_SECRET=your_secret_key

# Or on Windows
copy .env.example .env
# Edit the file with your database URL and JWT secret
```

---

## 📚 Common Tasks

### Add More Employees

```sql
INSERT INTO employees (name, email, phone, etype, salary, partner_type, company_id, status, is_active)
VALUES 
  ('John Doe', 'john@company.com', '9876543210', 'Full-time', 50000, 'Employee', 2, 'Active', true),
  ('Jane Smith', 'jane@company.com', '9876543211', 'Full-time', 45000, 'Employee', 2, 'Active', true),
  ('Bob Wilson', 'bob@company.com', '9876543212', 'Part-time', 25000, 'Employee', 2, 'Active', true);
```

### Add Transactions

```sql
INSERT INTO transactions (amount, description, category, type, date, account_id, company_id, category_id)
VALUES 
  (50000, 'Sales from Client A', 'Sales Income', 'Cash-In', NOW(), 5, 2, 1),
  (10000, 'Utilities bill', 'Utilities', 'Cash-Out', NOW(), 5, 2, 7),
  (5000, 'Office supplies', 'Supplies', 'Cash-Out', NOW(), 5, 2, 10);
```

### Check User Credentials

```sql
-- See all users
SELECT id, email, name, role, status FROM users WHERE company_id = 2;

-- See specific user
SELECT id, email, name, password FROM users WHERE email = 'admin@democompany.com';
```

---

## 🆘 Troubleshooting Commands

```bash
# Check database connection
psql -d your_database_name -c "SELECT 1"

# Check if PostgreSQL is running
systemctl status postgresql  # Linux
brew services list           # macOS

# View application logs
# Terminal where npm run dev is running

# Check port 3000 is available
netstat -tuln | grep 3000  # Linux/macOS
netstat -ano | findstr :3000  # Windows

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9  # Linux/macOS
taskkill /PID <PID> /F          # Windows
```

---

## 📋 Checklist Before Onboarding Customer

- [ ] Database is running
- [ ] Application is started: `npm run dev`
- [ ] You're logged in as OWNER (Brickbook.in)
- [ ] JWT token is valid
- [ ] All required fields filled:
  - [ ] Company name (unique)
  - [ ] Owner email (unique)
  - [ ] Owner name
  - [ ] Owner password
  - [ ] Budget amount
  - [ ] Package type
- [ ] No duplicate company names or emails

---

## ✅ Post-Onboarding Verification

1. **Login with new credentials**
   ```bash
   curl -X POST http://localhost:3000/api/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "owner@newcompany.com",
       "password": "their_password"
     }'
   ```

2. **Check in database**
   ```sql
   SELECT * FROM companies WHERE name = 'New Company';
   SELECT * FROM users WHERE email = 'owner@newcompany.com';
   SELECT * FROM accounts WHERE company_id = (SELECT id FROM companies WHERE name = 'New Company');
   ```

3. **Access application**
   - Log in at http://localhost:3000/login
   - Navigate through modules to verify

---

## 🎓 Learning Resources

1. `SETUP_GUIDE.md` - Detailed SQL script documentation
2. `CUSTOMER_ONBOARDING_QUICK_START.md` - Customer addition guide
3. `DATABASE_SETUP_COMPLETE_PACKAGE.md` - Overview and scenarios
4. `ADMIN_PANEL_GUIDE.md` - Admin features
5. `ER-DIAGRAM.md` - Database schema

---

**You're all set! 🚀 Choose your method and get started.**
