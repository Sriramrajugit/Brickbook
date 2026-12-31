-- ============================================================
-- 2. Create Site/Locations for the Company
-- ============================================================
-- Note: Replace COMPANY_ID with the actual company ID from step 1

INSERT INTO "public"."sites" ("name", "location", "company_id", "created_at", "updated_at")
VALUES 
  ('Main Office', 'Head Office, Mumbai', 2, NOW(), NOW()),
  ('Branch Office', 'Satellite Office, Pune', 2, NOW(), NOW()),
  ('Warehouse', 'Storage Facility, Thane', 2, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify sites created
-- SELECT id, name, location FROM sites WHERE company_id = COMPANY_ID;
