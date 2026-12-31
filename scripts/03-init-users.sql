-- ============================================================
-- 3. Create Users for the Company
-- ============================================================
-- Note: Replace COMPANY_ID and SITE_ID with actual IDs

-- Password hashes (use: bcrypt hash of 'password123')
-- For testing, all users have password: 'password123' (hashed)

INSERT INTO "public"."users" (
  "email", "name", "password", "role", "company_id", "site_id", "status", "created_at", "updated_at"
)
VALUES 
  -- Owner/Admin user (replace hash with actual bcrypt hash of your password)
  ('admin@testcompany.com', 'Admin User', '$2a$10$rLHVqWDBVn8V3r0Cr8JNmeKf.cT4gN9j/HW9TqL3L8b3u9QOxZmM.', 'OWNER', 2, NULL, 'Active', NOW(), NOW()),
  
  -- Site Manager (for Main Office)
  ('manager@testcompany.com', 'Site Manager', '$2a$10$rLHVqWDBVn8V3r0Cr8JNmeKf.cT4gN9j/HW9TqL3L8b3u9QOxZmM.', 'SITE_MANAGER', 2, 3, 'Active', NOW(), NOW()),
  
  -- Guest user
  ('guest@testcompany.com', 'Guest User', '$2a$10$rLHVqWDBVn8V3r0Cr8JNmeKf.cT4gN9j/HW9TqL3L8b3u9QOxZmM.', 'GUEST', 2, 3, 'Active', NOW(), NOW())
ON CONFLICT ("email") DO NOTHING;

-- Verify users created
-- SELECT id, email, name, role FROM users WHERE company_id = COMPANY_ID;
