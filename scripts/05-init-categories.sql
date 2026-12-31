-- ============================================================
-- 5. Create Categories for Transactions
-- ============================================================
-- Note: Replace COMPANY_ID with actual company ID

INSERT INTO "public"."categories" (
  "name", "description", "company_id", "created_at", "updated_at"
)
VALUES 
  -- Income Categories
  ('Sales Income', 'Revenue from sales', 2, NOW(), NOW()),
  ('Service Income', 'Revenue from services', 2, NOW(), NOW()),
  ('Interest Income', 'Interest earned', 2, NOW(), NOW()),
  
  -- Expense Categories
  ('Salary', 'Employee salary expenses', 2, NOW(), NOW()),
  ('Salary Advance', 'Advance payments to employees', 2, NOW(), NOW()),
  ('Rent', 'Rent and lease payments', 2, NOW(), NOW()),
  ('Utilities', 'Electricity, water, gas, internet', 2, NOW(), NOW()),
  ('Transport', 'Transportation and fuel costs', 2, NOW(), NOW()),
  ('Maintenance', 'Building and equipment maintenance', 2, NOW(), NOW()),
  ('Supplies', 'Office and stationery supplies', 2, NOW(), NOW()),
  ('Meals & Beverages', 'Office food and beverages', 2, NOW(), NOW()),
  ('Repairs', 'Equipment and facility repairs', 2, NOW(), NOW()),
  ('Professional Fees', 'Consultation and professional services', 2, NOW(), NOW()),
  ('Advertising', 'Marketing and advertising expenses', 2, NOW(), NOW()),
  ('Travel', 'Travel and accommodation', 2, NOW(), NOW()),
  ('Insurance', 'Insurance premiums', 2, NOW(), NOW()),
  ('Taxes', 'Tax payments', 2, NOW(), NOW()),
  ('Material', 'Raw material purchases', 2, NOW(), NOW()),
  ('Contractor Payment', 'Contractor and subcontractor payments', 2, NOW(), NOW()),
  ('Equipment Purchase', 'Equipment and tools purchase', 2, NOW(), NOW()),
  ('Other Expenses', 'Miscellaneous expenses', 2, NOW(), NOW()),
  ('Capital', 'Initial capital investment', 2, NOW(), NOW())
ON CONFLICT ("name", "company_id") DO NOTHING;

-- Verify categories created
-- SELECT id, name, description FROM categories WHERE company_id = COMPANY_ID;
