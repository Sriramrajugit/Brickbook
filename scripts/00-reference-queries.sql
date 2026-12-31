-- ============================================================
-- MASTER REFERENCE SCRIPT - Get All Necessary IDs
-- ============================================================
-- Use these queries to find the IDs you need for other scripts

-- 1. List all companies
SELECT id, name, package, is_demo_account, created_at 
FROM "public"."companies" 
ORDER BY created_at DESC;

-- 2. Find company ID and list all details
-- (Replace 'Demo Company' with your company name)
SELECT id, name, package, is_demo_account, audit_retention_days 
FROM "public"."companies" 
WHERE name = 'Demo Company';

-- 3. List all sites for a company
SELECT id, name, location, company_id 
FROM "public"."sites" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY name;

-- 4. List all users for a company
SELECT id, email, name, role, site_id, company_id 
FROM "public"."users" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY role;

-- 5. List all accounts for a company
SELECT id, name, type, budget, site_id, company_id 
FROM "public"."accounts" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY name;

-- 6. List all categories for a company
SELECT id, name, description, company_id 
FROM "public"."categories" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY name;

-- 7. List all employees for a company
SELECT id, name, email, etype, salary, partner_type, status 
FROM "public"."employees" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY name;

-- 8. List all suppliers for a company
SELECT id, name, email, phone, company_id 
FROM "public"."suppliers" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY name;

-- 9. List all items for a company
SELECT id, name, category, current_stock, default_rate, company_id 
FROM "public"."items" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY name;

-- 10. List all transactions for a company
SELECT id, amount, description, type, date, account_id, company_id 
FROM "public"."transactions" 
WHERE company_id = 2  -- Replace with your company ID
ORDER BY date DESC;

-- 11. Summary statistics for a company
SELECT 
  c.id, c.name, c.package,
  COUNT(DISTINCT u.id) as users_count,
  COUNT(DISTINCT e.id) as employees_count,
  COUNT(DISTINCT a.id) as accounts_count,
  COUNT(DISTINCT t.id) as transactions_count,
  COUNT(DISTINCT s.id) as sites_count,
  COUNT(DISTINCT sup.id) as suppliers_count
FROM "public"."companies" c
LEFT JOIN "public"."users" u ON c.id = u.company_id
LEFT JOIN "public"."employees" e ON c.id = e.company_id
LEFT JOIN "public"."accounts" a ON c.id = a.company_id
LEFT JOIN "public"."transactions" t ON c.id = t.company_id
LEFT JOIN "public"."sites" s ON c.id = s.company_id
LEFT JOIN "public"."suppliers" sup ON c.id = sup.company_id
WHERE c.id = 2  -- Replace with your company ID
GROUP BY c.id, c.name, c.package;

-- 12. Advanced: Company Dashboard with Financial Summary
SELECT 
  c.name as company_name,
  c.package,
  COUNT(DISTINCT u.id) as total_users,
  COUNT(DISTINCT e.id) as total_employees,
  COUNT(DISTINCT a.id) as total_accounts,
  SUM(CASE WHEN t.type = 'Cash-In' THEN t.amount ELSE 0 END) as total_income,
  SUM(CASE WHEN t.type = 'Cash-Out' THEN t.amount ELSE 0 END) as total_expense,
  SUM(a.budget) as total_budget_allocated
FROM "public"."companies" c
LEFT JOIN "public"."users" u ON c.id = u.company_id
LEFT JOIN "public"."employees" e ON c.id = e.company_id
LEFT JOIN "public"."accounts" a ON c.id = a.company_id
LEFT JOIN "public"."transactions" t ON c.id = t.company_id
WHERE c.id = 2  -- Replace with your company ID
GROUP BY c.id, c.name, c.package;
