-- ============================================================
-- 6. Create Employees and Partners
-- ============================================================
-- Note: Replace COMPANY_ID with actual company ID

INSERT INTO "public"."employees" (
  "name", "email", "phone", "etype", "salary", "partner_type", "company_id", "address", "status", "is_active", "created_at", "updated_at"
)
VALUES 
  -- Full-time Employees
  ('Rajesh Kumar', 'rajesh@testcompany.com', '9876543210', 'Full-time', 50000.00, 'Employee', 2, 'Mumbai', 'Active', true, NOW(), NOW()),
  ('Priya Singh', 'priya@testcompany.com', '9876543211', 'Full-time', 45000.00, 'Employee', 2, 'Mumbai', 'Active', true, NOW(), NOW()),
  ('Amit Patel', 'amit@testcompany.com', '9876543212', 'Full-time', 55000.00, 'Employee', 2, 'Pune', 'Active', true, NOW(), NOW()),
  ('Neha Verma', 'neha@testcompany.com', '9876543213', 'Full-time', 48000.00, 'Employee', 2, 'Mumbai', 'Active', true, NOW(), NOW()),
  
  -- Part-time Employees
  ('Rahul Sharma', 'rahul@testcompany.com', '9876543214', 'Part-time', 25000.00, 'Employee', 2, 'Mumbai', 'Active', true, NOW(), NOW()),
  ('Sneha Das', 'sneha@testcompany.com', '9876543215', 'Part-time', 20000.00, 'Employee', 2, 'Mumbai', 'Active', true, NOW(), NOW()),
  
  -- Contractors/Partners
  ('BuildTech Pvt Ltd', 'contact@buildtech.com', '9876543220', 'Contractor', 100000.00, 'Contractor', 2, 'Bangalore', 'Active', true, NOW(), NOW()),
  ('Electro Supplies Co', 'sales@electrosupplies.com', '9876543221', 'Supplier', NULL, 'Supplier', 2, 'Mumbai', 'Active', true, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify employees created
-- SELECT id, name, email, etype, salary FROM employees WHERE company_id = COMPANY_ID;
