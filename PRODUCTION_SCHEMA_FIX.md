================================================================================
                    PRODUCTION FIX - DO NOT USE MIGRATE DEV
================================================================================

The local migration won't work because local DB already exists.

For production, we need to:
1. Keep the schema as-is (already restored to original)
2. Commit it
3. Let Railway handle the migration on first deploy

================================================================================
                          COMMIT NOW
================================================================================

Step 1: Stage the schema changes
```bash
git add prisma/schema.prisma
git status
# Should show prisma/schema.prisma modified
```

Step 2: Commit
```bash
git commit -m "Restore schema: Add transactionId to Advance model

Restored the original Advance model with:
- transactionId Int? field
- transaction Transaction? relationship
- transactionId index

This matches the intended database schema where advances can be linked to transactions.

Production database will need the transactionId column added via direct SQL or migration.

Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"

git push origin main
```

Step 3: Deploy to Production
```bash
railway deploy --force
```

================================================================================
                          WHAT HAPPENS NEXT
================================================================================

When Railway deploys:
1. It will try to run Prisma generate
2. Prisma will see the schema expects transactionId column
3. Build might fail if column doesn't exist in production DB

SOLUTION for Production Database:
You need to manually add the column to production PostgreSQL:

```sql
-- Connect to production database and run:
ALTER TABLE advances ADD COLUMN "transactionId" INTEGER;
CREATE INDEX "advances_transactionId_idx" ON advances("transactionId");
ALTER TABLE advances ADD CONSTRAINT "advances_transactionId_fkey" 
  FOREIGN KEY ("transactionId") REFERENCES transactions(id) ON DELETE SET NULL;
```

OR tell your database administrator to run that SQL.

================================================================================
                          STEPS
================================================================================

1. Commit the schema (commands above)
2. Push to git
3. Either:
   A) Add the column to production database manually (SQL above)
   B) Then deploy to Railway

OR ask your DBA to add the column first, then deploy.

================================================================================
