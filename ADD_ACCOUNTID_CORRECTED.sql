-- CORRECTED SQL - Add accountId to project_tasks table
-- Run this in your PostgreSQL client

-- Step 1: Check if column already exists
-- SELECT EXISTS (
--   SELECT 1 FROM information_schema.columns 
--   WHERE table_name='project_tasks' AND column_name='accountId'
-- );

-- Step 2: Add accountId column (if it doesn't exist)
ALTER TABLE project_tasks 
ADD COLUMN "accountId" INTEGER;

-- Step 3: Add foreign key constraint
ALTER TABLE project_tasks
ADD CONSTRAINT project_tasks_accountid_fkey
FOREIGN KEY ("accountId") REFERENCES accounts(id) ON DELETE SET NULL;

-- Step 4: Create index for performance
CREATE INDEX project_tasks_companyid_accountid_dueat_idx 
ON project_tasks("companyId", "accountId", "dueAt");

-- Done! All SQL executed successfully
