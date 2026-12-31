-- ============================================================
-- 7. Create Transactions (Sample Data)
-- ============================================================
-- Note: Replace COMPANY_ID, ACCOUNT_ID, CATEGORY_ID, USER_ID, SITE_ID with actual IDs

INSERT INTO "public"."transactions" (
  "amount", "description", "category", "type", "date", "account_id", "company_id", "site_id", "created_by", "category_id", "payment_mode", "created_at", "updated_at"
)
VALUES 
  -- Income Transactions
  (50000.00, 'Sales payment from Client A', 'Sales Income', 'Cash-In', NOW() - INTERVAL '30 days', 5, 2, 3, 1, 1, 'Bank Transfer', NOW(), NOW()),
  (75000.00, 'Service revenue - Project XYZ', 'Service Income', 'Cash-In', NOW() - INTERVAL '25 days', 5, 2, 3, 1, 2, 'Bank Transfer', NOW(), NOW()),
  
  -- Salary Payments
  (50000.00, 'Salary - Rajesh Kumar', 'Salary', 'Cash-Out', NOW() - INTERVAL '20 days', 5, 2, 3, 1, 4, 'G-Pay', NOW(), NOW()),
  (45000.00, 'Salary - Priya Singh', 'Salary', 'Cash-Out', NOW() - INTERVAL '20 days', 5, 2, 3, 1, 4, 'G-Pay', NOW(), NOW()),
  
  -- Rent Payment
  (25000.00, 'Office rent - Main Location', 'Rent', 'Cash-Out', NOW() - INTERVAL '15 days', 5, 2, 3, 1, 6, 'Bank Transfer', NOW(), NOW()),
  
  -- Utilities Payment
  (8500.00, 'Electricity bill for Main Office', 'Utilities', 'Cash-Out', NOW() - INTERVAL '12 days', 5, 2, 3, 1, 7, 'G-Pay', NOW(), NOW()),
  (3200.00, 'Internet and Phone', 'Utilities', 'Cash-Out', NOW() - INTERVAL '12 days', 5, 2, 3, 1, 7, 'G-Pay', NOW(), NOW()),
  
  -- Material/Supplies Purchase
  (15000.00, 'Cement and construction materials', 'Material', 'Cash-Out', NOW() - INTERVAL '10 days', 5, 2, 3, 1, 18, 'Bank Transfer', NOW(), NOW()),
  (5500.00, 'Stationery and office supplies', 'Supplies', 'Cash-Out', NOW() - INTERVAL '10 days', 5, 2, 3, 1, 10, 'G-Pay', NOW(), NOW()),
  
  -- Transportation
  (3000.00, 'Fuel for vehicles', 'Transport', 'Cash-Out', NOW() - INTERVAL '8 days', 5, 2, 3, 1, 8, 'G-Pay', NOW(), NOW()),
  
  -- Contractor Payment
  (50000.00, 'BuildTech - Construction work', 'Contractor Payment', 'Cash-Out', NOW() - INTERVAL '5 days', 5, 2, 3, 1, 19, 'Bank Transfer', NOW(), NOW()),
  
  -- Maintenance
  (2500.00, 'Equipment maintenance', 'Maintenance', 'Cash-Out', NOW() - INTERVAL '3 days', 5, 2, 3, 1, 9, 'G-Pay', NOW(), NOW()),
  
  -- Meals & Beverages
  (1200.00, 'Office tea and coffee', 'Meals & Beverages', 'Cash-Out', NOW() - INTERVAL '2 days', 5, 2, 3, 1, 11, 'Cash', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify transactions created
-- SELECT id, amount, description, type, date FROM transactions WHERE company_id = COMPANY_ID ORDER BY date DESC;
