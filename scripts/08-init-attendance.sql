-- ============================================================
-- 8. Create Attendance Records
-- ============================================================
-- Note: Replace COMPANY_ID and EMPLOYEE_IDs with actual IDs

INSERT INTO "public"."attendances" (
  "employee_id", "date", "status", "company_id", "created_at", "updated_at"
)
VALUES 
  -- Rajesh Kumar - ID 5
  (5, NOW() - INTERVAL '20 days', 1, 2, NOW(), NOW()),
  (5, NOW() - INTERVAL '19 days', 1, 2, NOW(), NOW()),
  (5, NOW() - INTERVAL '18 days', 0, 2, NOW(), NOW()),  -- Absent
  (5, NOW() - INTERVAL '17 days', 1, 2, NOW(), NOW()),
  (5, NOW() - INTERVAL '16 days', 1, 2, NOW(), NOW()),
  
  -- Priya Singh - ID 6
  (6, NOW() - INTERVAL '20 days', 1, 2, NOW(), NOW()),
  (6, NOW() - INTERVAL '19 days', 1, 2, NOW(), NOW()),
  (6, NOW() - INTERVAL '18 days', 1, 2, NOW(), NOW()),
  (6, NOW() - INTERVAL '17 days', 0.5, 2, NOW(), NOW()),  -- Half day
  (6, NOW() - INTERVAL '16 days', 1, 2, NOW(), NOW()),
  
  -- Amit Patel - ID 7
  (7, NOW() - INTERVAL '20 days', 1, 2, NOW(), NOW()),
  (7, NOW() - INTERVAL '19 days', 1, 2, NOW(), NOW()),
  (7, NOW() - INTERVAL '18 days', 1, 2, NOW(), NOW()),
  (7, NOW() - INTERVAL '17 days', 1, 2, NOW(), NOW()),
  (7, NOW() - INTERVAL '16 days', 1, 2, NOW(), NOW()),
  
  -- Neha Verma - ID 8
  (8, NOW() - INTERVAL '20 days', 1, 2, NOW(), NOW()),
  (8, NOW() - INTERVAL '19 days', 1, 2, NOW(), NOW()),
  (8, NOW() - INTERVAL '18 days', 1, 2, NOW(), NOW()),
  (8, NOW() - INTERVAL '17 days', 1, 2, NOW(), NOW()),
  (8, NOW() - INTERVAL '16 days', 0, 2, NOW(), NOW())   -- Absent
ON CONFLICT ("employee_id", "date") DO NOTHING;

-- Verify attendance records
-- SELECT a.id, e.name, a.date, a.status FROM attendances a 
-- JOIN employees e ON a.employee_id = e.id 
-- WHERE a.company_id = COMPANY_ID 
-- ORDER BY a.date DESC;
