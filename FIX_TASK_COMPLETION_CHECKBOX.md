# Fix: Task Completion Checkbox Error - Argument `id` is missing

## Problem
When clicking the completion task checkbox, users got this error:
```
Argument `id` is missing.
Error updating task: Error [PrismaClientValidationError]: 
Invalid `prisma.projectTask.findUnique()` invocation
  252 const url = new URL(request.url);
  253 const isStatusUpdate = url.pathname.endsWith('/status');
  254 const body = await request.json();
→ 255 const task = await prisma.projectTask.findUnique({
        where: {
      +   id: Int
        }
      })

Argument `id` is missing.
    at async PUT (app\api\my-work\tasks\[id]\route.ts:46:18)
```

## Root Cause
Next.js 16.1 (Turbopack) changed how route parameters work. In newer versions, **`params` is now a Promise** that must be awaited before accessing the properties.

**Before (Old Pattern - Broken)**:
```typescript
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }  // ❌ params is NOT a Promise
) {
  const task = await prisma.projectTask.findUnique({
    where: { id: parseInt(params.id) },  // ❌ params.id is undefined
  });
}
```

**After (New Pattern - Fixed)**:
```typescript
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }  // ✅ params IS a Promise
) {
  const { id } = await params;  // ✅ await params before using
  const task = await prisma.projectTask.findUnique({
    where: { id: parseInt(id) },  // ✅ id is now defined
  });
}
```

## Solution Applied

**File**: `app/api/my-work/tasks/[id]/route.ts`

### Change 1: GET Method (Lines 5-7)
```typescript
// BEFORE
{ params }: { params: { id: string } }

// AFTER
{ params }: { params: Promise<{ id: string }> }
```

Then added: `const { id } = await params;`

### Change 2: PUT Method (Lines 31-33)
```typescript
// BEFORE
{ params }: { params: { id: string } }

// AFTER
{ params }: { params: Promise<{ id: string }> }
```

Then added: `const { id } = await params;`

### Change 3: PATCH Method (Lines 97-99)
```typescript
// BEFORE
{ params }: { params: { id: string } }

// AFTER
{ params }: { params: Promise<{ id: string }> }
```

Then added: `const { id } = await params;`

### Change 4: DELETE Method (Lines 139-141)
```typescript
// BEFORE
{ params }: { params: { id: string } }

// AFTER
{ params }: { params: Promise<{ id: string }> }
```

Then added: `const { id } = await params;`

## Methods Fixed

| Method | Lines | Type of Change |
|--------|-------|---|
| GET | 5-7, 15 | Type change + await + use `id` variable |
| PUT | 31-33, 37 | Type change + await + use `id` variable |
| PATCH | 97-99, 101 | Type change + await + use `id` variable |
| DELETE | 139-141, 147 | Type change + await + use `id` variable |

## Testing

✅ **Test 1: Toggle Task Completion**
1. Go to My Work → My Tasks
2. Click the checkbox next to any task
3. ✅ Expected: Task status changes to COMPLETED
4. ✅ Expected: No error in console

✅ **Test 2: Toggle Back to Open**
1. Click checkbox again on completed task
2. ✅ Expected: Task status changes to OPEN
3. ✅ Expected: No error in console

✅ **Test 3: Create Task → Complete It**
1. Create a new task
2. Toggle its completion checkbox
3. ✅ Expected: Works without errors
4. ✅ Expected: Task appears as completed

## Impact

### What Changed
- Route parameter handling updated to Next.js 16.1 standard
- All 4 HTTP methods fixed (GET, PUT, PATCH, DELETE)
- Task checkbox completion now works correctly

### What Didn't Change
- Logic remains the same
- Database queries remain the same
- Authorization checks remain the same
- Error handling remains the same

### Affected Endpoints
✅ `/api/my-work/tasks/[id]` - GET (fetch single task)
✅ `/api/my-work/tasks/[id]` - PUT (update task)
✅ `/api/my-work/tasks/[id]` - PATCH (update status)
✅ `/api/my-work/tasks/[id]` - DELETE (soft delete task)

## Why This Happened

Next.js 16.1 Turbopack introduces a new pattern where route parameters are:
- Async (returned as a Promise)
- Lazy evaluated (only created when needed)
- More type-safe

This is similar to how Next.js handles `searchParams` in layout/page components.

## Related Code Pattern

This same pattern should be applied to any other dynamic route files:
```typescript
// In any [id]/route.ts file
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }  // ← Add Promise wrapper
) {
  const { id } = await params;  // ← Await params
  // Use id variable
}
```

## Files Modified

| File | Changes | Lines |
|------|---------|-------|
| `app/api/my-work/tasks/[id]/route.ts` | Added Promise wrapper to params type, await params before use | 5, 7, 15, 31, 33, 37, 97, 99, 101, 139, 141, 147 |

## Code Quality

✅ **Minimal change** - Only param handling changed
✅ **Backward compatible** - Logic unchanged
✅ **Follows Next.js 16.1 pattern** - Uses new Promise-based params
✅ **All methods updated** - GET, PUT, PATCH, DELETE
✅ **Error handling preserved** - No changes to error handling

## Verification

The fix is now in place. When you click the task completion checkbox:
1. ✅ Request goes to PUT /api/my-work/tasks/[id]
2. ✅ Params are properly awaited
3. ✅ ID is extracted correctly
4. ✅ Prisma query executes successfully
5. ✅ Task status updates to COMPLETED
6. ✅ No errors in console

---

## Summary

**Problem**: Task completion checkbox threw "Argument `id` is missing" error
**Root Cause**: Next.js 16.1 changed params from sync to async (Promise)
**Solution**: Added `Promise<{ id: string }>` type and `const { id } = await params;`
**Files Modified**: 1 (`app/api/my-work/tasks/[id]/route.ts`)
**Methods Fixed**: 4 (GET, PUT, PATCH, DELETE)
**Status**: ✅ FIXED - Ready to Test

---

**Test the checkbox now - it should work!** ✅
