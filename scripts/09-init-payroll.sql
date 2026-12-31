-- ============================================================
-- 9. Create Payroll Records
-- ============================================================
-- Note: Replace COMPANY_ID, EMPLOYEE_IDs, ACCOUNT_ID with actual IDs

INSERT INTO "public"."payrolls" (
  "employee_id", "amount", "account_id", "from_date", "to_date", "remarks", "company_id", "created_at", "updated_at"
)
VALUES 
  -- January 2026 Payroll
  (5, 50000.00, 5, '2026-01-01', '2026-01-31', 'January salary', 2, NOW(), NOW()),
  (6, 45000.00, 5, '2026-01-01', '2026-01-31', 'January salary', 2, NOW(), NOW()),
  (7, 55000.00, 5, '2026-01-01', '2026-01-31', 'January salary', 2, NOW(), NOW()),
  (8, 48000.00, 5, '2026-01-01', '2026-01-31', 'January salary', 2, NOW(), NOW()),
  
  -- February 2026 Payroll (partial)
  (5, 50000.00, 5, '2026-02-01', '2026-02-28', 'February salary', 2, NOW(), NOW()),
  (6, 45000.00, 5, '2026-02-01', '2026-02-28', 'February salary', 2, NOW(), NOW()),
  (7, 55000.00, 5, '2026-02-01', '2026-02-28', 'February salary', 2, NOW(), NOW()),
  
  -- March 2026 Payroll (current)
  (5, 50000.00, 5, '2026-03-01', '2026-03-31', 'March salary', 2, NOW(), NOW()),
  (6, 45000.00, 5, '2026-03-01', '2026-03-31', 'March salary', 2, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify payroll records
-- SELECT p.id, e.name, p.amount, p.from_date, p.to_date FROM payrolls p 
-- JOIN employees e ON p.employee_id = e.id 
-- WHERE p.company_id = COMPANY_ID 
-- ORDER BY p.from_date DESC;
