# Bug Fix: Salary Advance Cascade Delete

## Issue
When a Salary Advance transaction is deleted from the Transaction table, the corresponding record in the Advance table was NOT being deleted. This caused:
- Stale advance records remaining in the database
- Incorrect payroll calculations showing wrong values
- Data inconsistency between Transaction and Advance tables

## Root Cause
The transaction deletion endpoints did not include logic to cascade delete related Advance records. The `Advance` model has a `transactionId` foreign key that links it to Transaction, but this relationship was not being handled during transaction deletion.

```prisma
model Advance {
  ...
  transactionId Int?
  transaction   Transaction? @relation(fields: [transactionId], references: [id])
}
```

## Solution
Added cascade delete logic to both transaction deletion endpoints:

### 1. DELETE /api/transactions/[id]/route.ts
- **File**: `app/api/transactions/[id]/route.ts`
- **Change**: After deleting the transaction, also delete any advances linked to it
- **Code Added**:
```typescript
// Delete any advances linked to this transaction (e.g., Salary Advances)
await prisma.advance.deleteMany({
  where: { transactionId: parseInt(params.id) }
});
```

### 2. DELETE /api/transactions/route.ts
- **File**: `app/api/transactions/route.ts`
- **Change**: After deleting the transaction, also delete any advances linked to it
- **Code Added**:
```typescript
const transactionId = parseInt(id);

// Delete any advances linked to this transaction (e.g., Salary Advances)
await prisma.advance.deleteMany({
  where: { transactionId }
});

await prisma.transaction.delete({
  where: { id: transactionId }
});
```

## Behavior After Fix
1. When a Salary Advance transaction is deleted:
   - The advance record is automatically deleted from the Advance table
   - Both tables remain in sync
   - Payroll calculations will be accurate

2. Existing check on Advance screen:
   - Already had logic to handle advance deletion
   - Now works properly because orphaned advances won't exist

## Testing Checklist
- [ ] Delete a Salary Advance transaction from the Transactions page
- [ ] Verify the advance is removed from the Advances screen
- [ ] Verify the advance is removed from the database
- [ ] Verify payroll calculations reflect the correct values
- [ ] Test both deletion endpoints:
  - Direct delete via `/api/transactions/[id]`
  - Delete via `/api/transactions?id=X`

## Related Files
- `app/api/transactions/[id]/route.ts` - Individual transaction deletion (Updated)
- `app/api/transactions/route.ts` - Bulk transaction deletion (Updated)
- `app/api/advances/route.ts` - Advance API (Already had delete logic)
- `prisma/schema.prisma` - Database schema (No changes needed)

## Notes
- No database migration required (relationship already exists)
- Prisma client automatically handles the foreign key constraints
- Audit logs will record the transaction deletion; advances are cleaned up silently
- Bill payment transactions are protected from deletion, which also protects related advances
