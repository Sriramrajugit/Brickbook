-- ============================================================
-- 11. Create Suppliers
-- ============================================================
-- Note: Replace COMPANY_ID with actual company ID

INSERT INTO "public"."suppliers" (
  "name", "email", "phone", "address", "company_id", "created_at", "updated_at"
)
VALUES 
  ('BuildTech Suppliers', 'procurement@buildtech.com', '9876543301', 'Mumbai, Maharashtra', 2, NOW(), NOW()),
  ('Electro Supplies Pvt Ltd', 'sales@electrosupplies.com', '9876543302', 'Bangalore, Karnataka', 2, NOW(), NOW()),
  ('Material Mart', 'orders@materialmart.com', '9876543303', 'Pune, Maharashtra', 2, NOW(), NOW()),
  ('Premium Logistics', 'contact@premiumlogistics.com', '9876543304', 'Delhi, India', 2, NOW(), NOW()),
  ('Office World', 'sales@officeworld.com', '9876543305', 'Mumbai, Maharashtra', 2, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify suppliers created
-- SELECT id, name, email, phone FROM suppliers WHERE company_id = COMPANY_ID;
