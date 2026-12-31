-- ============================================================
-- 10. Create Advances (Salary Advances)
-- ============================================================
-- Note: Replace COMPANY_ID, EMPLOYEE_IDs, TRANSACTION_ID with actual IDs

INSERT INTO "public"."advances" (
  "employee_id", "amount", "reason", "date", "company_id", "transaction_id", "created_at", "updated_at"
)
VALUES 
  -- Advances given to employees
  (5, 10000.00, 'Medical emergency', NOW() - INTERVAL '15 days', 2, NULL, NOW(), NOW()),
  (6, 5000.00, 'Personal need', NOW() - INTERVAL '10 days', 2, NULL, NOW(), NOW()),
  (7, 15000.00, 'Wedding expenses', NOW() - INTERVAL '5 days', 2, NULL, NOW(), NOW()),
  (8, 7500.00, 'Travel expenses', NOW() - INTERVAL '3 days', 2, NULL, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify advance records
-- SELECT a.id, e.name, a.amount, a.reason, a.date FROM advances a 
-- JOIN employees e ON a.employee_id = e.id 
-- WHERE a.company_id = COMPANY_ID 
-- ORDER BY a.date DESC;
