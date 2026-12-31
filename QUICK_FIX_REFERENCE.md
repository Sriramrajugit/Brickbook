# Quick Fix Reference: Dashboard Task Count

## The Problem
Dashboard showed 0 tasks even after creating many.

## The 3-Part Fix

### Part 1: Set assignedTo When Creating Tasks
```typescript
// app/api/my-work/tasks/route.ts (line 75)
const task = await prisma.projectTask.create({
  data: {
    // ... other fields
    assignedTo: user.id,  // ✅ THIS LINE WAS MISSING
    // ... more fields
  },
});
```

### Part 2: Accept All Form Fields
```typescript
// app/api/my-work/tasks/route.ts (line 68)
const { title, description, priority = 'MEDIUM', dueAt, accountId, scope = 'PROJECT', siteId } = body;
// ✅ NOW ACCEPTS: dueAt, accountId, scope (was missing before)
```

### Part 3: Fetch with Correct View
```typescript
// app/page.tsx (line 70)
const res = await fetch('/api/my-work/tasks?limit=100&view=ALL')
// ✅ CHANGED FROM: ?limit=100 (which defaults to view='MY')
```

## Why It Works

| Component | Before | After |
|-----------|--------|-------|
| Task Creation | `assignedTo = NULL` | `assignedTo = user.id` ✅ |
| API Filtering | Only shows WHERE assignedTo=user.id | Shows all via view=ALL ✅ |
| Dashboard Fetch | Defaults to view='MY' | Explicitly view='ALL' ✅ |
| Form Fields | dueAt/accountId lost | Properly saved ✅ |

## Test It

1. Create a task via My Work
2. Go to Dashboard
3. Check My Work section - should show correct count now ✅

## If Old Tasks Still Don't Show

Old tasks created before this fix have `assignedTo = NULL`. To fix them:

```sql
UPDATE public.ProjectTask 
SET assignedTo = createdBy 
WHERE assignedTo IS NULL 
AND itemType = 'TASK';
```

Then refresh Dashboard!

## Files Changed
- ✅ `app/api/my-work/tasks/route.ts` (2 changes)
- ✅ `app/page.tsx` (1 change)

---

**Result**: Dashboard now shows correct task counts! 🎉
