-- ============================================================
-- 4. Create Accounts (Cash, Bank, etc.)
-- ============================================================
-- Note: Replace COMPANY_ID and SITE_ID with actual IDs

INSERT INTO "public"."accounts" (
  "name", "type", "budget", "company_id", "site_id", "created_at", "updated_at", "project_status", "address", "city", "state", "zip"
)
VALUES 
  -- Cash Account
  ('Cash Account', 'General', 150000.00, 2, 3, NOW(), NOW(), 'Active', 'Main Office', 'Mumbai', 'Maharashtra', '400001'),
  
  -- Bank Account - HDFC
  ('HDFC Bank Account', 'Bank', 500000.00, 2, 3, NOW(), NOW(), 'Active', 'HDFC Branch, Dadar', 'Mumbai', 'Maharashtra', '400014'),
  
  -- Bank Account - ICICI
  ('ICICI Bank Account', 'Bank', 350000.00, 2, 3, NOW(), NOW(), 'Active', 'ICICI Branch, Worli', 'Mumbai', 'Maharashtra', '400025'),
  
  -- Petty Cash
  ('Petty Cash', 'Petty Cash', 25000.00, 2, 3, NOW(), NOW(), 'Active', 'Office Cabinet', 'Mumbai', 'Maharashtra', '400001'),
  
  -- Project Account - Main Project
  ('Project Main - Budget', 'Project', 1000000.00, 2, 3, NOW(), NOW(), 'Yet to start', '123 Construction Site', 'Mumbai', 'Maharashtra', '400050'),
  
  -- Supplier Payment Account
  ('Supplier Payables', 'General', 200000.00, 2, 3, NOW(), NOW(), 'Active', 'Main Office', 'Mumbai', 'Maharashtra', '400001')
ON CONFLICT DO NOTHING;

-- Verify accounts created
-- SELECT id, name, type, budget FROM accounts WHERE company_id = COMPANY_ID;
