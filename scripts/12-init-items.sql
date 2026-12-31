-- ============================================================
-- 12. Create Items/Products
-- ============================================================
-- Note: Replace COMPANY_ID and SUPPLIER_IDs with actual IDs

INSERT INTO "public"."items" (
  "name", "description", "category", "unit", "opening_stock", "current_stock", "reorder_level", "default_rate", "company_id", "created_at", "updated_at"
)
VALUES 
  -- Building Materials
  ('Cement Bags', 'Portland cement 50kg bags', 'Building Materials', 'Bag', 100, 85, 20, 450.00, 2, NOW(), NOW()),
  ('Steel Rods', 'Mild steel rods for construction', 'Steel', 'Ton', 10, 7, 2, 50000.00, 2, NOW(), NOW()),
  ('Bricks', 'Red clay bricks for masonry', 'Building Materials', 'Thousand', 50, 40, 10, 5000.00, 2, NOW(), NOW()),
  ('Sand', 'Construction sand', 'Materials', 'Ton', 25, 18, 5, 800.00, 2, NOW(), NOW()),
  
  -- Electrical Supplies
  ('Electrical Wire', 'Copper electrical cable - 2.5mm', 'Electrical', 'Meter', 500, 350, 100, 15.00, 2, NOW(), NOW()),
  ('Switches & Outlets', 'Electrical switches and outlets', 'Electrical', 'Piece', 200, 150, 50, 150.00, 2, NOW(), NOW()),
  ('LED Lights', 'LED bulbs 20W', 'Electrical', 'Piece', 100, 75, 25, 300.00, 2, NOW(), NOW()),
  
  -- Office Supplies
  ('A4 Paper', 'Office paper 500 sheets', 'Stationery', 'Ream', 50, 35, 10, 350.00, 2, NOW(), NOW()),
  ('Pens', 'Ball point pens (pack of 10)', 'Stationery', 'Box', 100, 65, 20, 100.00, 2, NOW(), NOW()),
  ('Notebooks', 'Spiral notebooks 200 pages', 'Stationery', 'Piece', 75, 50, 15, 80.00, 2, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Verify items created
-- SELECT id, name, category, current_stock, default_rate FROM items WHERE company_id = COMPANY_ID;
