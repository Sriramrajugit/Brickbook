-- ============================================================================
-- SQL SCRIPT TO ADD transactionId COLUMN TO advances TABLE
-- ============================================================================
-- Run this in PGAdmin on your PRODUCTION database
-- ============================================================================

-- Step 1: Add the transactionId column
ALTER TABLE advances ADD COLUMN "transactionId" INTEGER NULL;

-- Step 2: Create the index on transactionId
CREATE INDEX "advances_transactionId_idx" ON advances("transactionId");

-- Step 3: Add the foreign key constraint
ALTER TABLE advances ADD CONSTRAINT "advances_transactionId_fkey" 
  FOREIGN KEY ("transactionId") REFERENCES transactions(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- ============================================================================
-- VERIFICATION - Run this after to confirm the changes
-- ============================================================================

-- Check if column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'advances' AND column_name = 'transactionId';

-- Check if index exists
SELECT indexname FROM pg_indexes 
WHERE tablename = 'advances' AND indexname = 'advances_transactionId_idx';

-- Check if constraint exists
SELECT constraint_name 
FROM information_schema.table_constraints 
WHERE table_name = 'advances' AND constraint_name = 'advances_transactionId_fkey';

-- ============================================================================
-- If all three verification queries return results, you're good to go!
-- ============================================================================
