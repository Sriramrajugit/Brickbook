-- ============================================================
-- 1. Initialize Company and Core Setup
-- ============================================================

-- Create a new company
INSERT INTO "public"."companies" ("name", "created_at", "updated_at", "audit_retention_days", "package", "is_demo_account")
VALUES ('Test Company XYZ', NOW(), NOW(), 365, 'FOUNDATION', false)
ON CONFLICT ("name") DO NOTHING;

-- Get the company ID (adjust if needed based on your company name)
-- You can use: SELECT id FROM companies WHERE name = 'Test Company XYZ';
