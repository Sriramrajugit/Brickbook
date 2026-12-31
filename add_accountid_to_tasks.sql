-- SQL to add accountId field to project_tasks table
-- Run this in your PostgreSQL database directly

ALTER TABLE project_tasks 
ADD COLUMN "accountId" INTEGER;

ALTER TABLE project_tasks
ADD CONSTRAINT "project_tasks_accountId_fkey"
FOREIGN KEY ("accountId") REFERENCES accounts(id) ON DELETE SET NULL;

CREATE INDEX "project_tasks_companyId_accountId_dueAt_idx" 
ON project_tasks("companyId", "accountId", "dueAt");
