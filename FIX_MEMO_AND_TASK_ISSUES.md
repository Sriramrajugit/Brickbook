# Fix: Memo and Task Issues

## Problem Summary

### 1. **Memo Issue: "No action" - silently redirects**
- When you create a memo, the form submits successfully but then silently redirects
- **Root Cause:** The `/my-work/create` page redirects to `/my-work/tasks` after creating ANY item type
- **Missing:** There's no `/my-work/memos` page to view created memos
- Memos ARE being created in the database, but you can't see them!

### 2. **Task Issue: "Unknown argument `accountId`"**
- When creating a task with an account/project, error: "Unknown argument `accountId`"
- **Root Cause:** The `ProjectTask` schema doesn't have `accountId` field yet
- **Status:** Schema has been updated, but needs database migration

---

## Solution

### Part 1: Fix Memo Issue (Immediate)

**Step 1:** Create the memos list page
Since we can't create directories directly, please do this in your IDE:
1. Right-click on `app/my-work/`
2. Create new folder: `memos`
3. Inside that folder, create new file: `page.tsx`
4. Copy the content from [MEMOS_PAGE_CODE.txt](#appendix-memos-page-code) below

**Step 2:** Update the create form to redirect to memos
In `app/my-work/create/page.tsx`, find line ~94 and change:
```typescript
// OLD:
setTimeout(() => {
  router.push('/my-work/tasks');
}, 1500);

// NEW:
setTimeout(() => {
  if (formData.itemType === 'MEMO') {
    router.push('/my-work/memos');
  } else {
    router.push('/my-work/tasks');
  }
}, 1500);
```

**Step 3:** Update navigation to include Memos link
In `app/components/Navigation.tsx`, add after the Reminders link:
```typescript
{ name: 'Memos', href: '/my-work/memos' },
```

---

### Part 2: Fix Task accountId Issue (Requires Database Change)

**Step 1:** Run the SQL migration
Open your PostgreSQL client (pgAdmin, DBeaver, or CLI) and run:

```sql
-- Add accountId field to project_tasks table
ALTER TABLE project_tasks 
ADD COLUMN "accountId" INTEGER;

-- Add foreign key constraint
ALTER TABLE project_tasks
ADD CONSTRAINT "project_tasks_accountId_fkey"
FOREIGN KEY ("accountId") REFERENCES accounts(id) ON DELETE SET NULL;

-- Add index for performance
CREATE INDEX "project_tasks_companyId_accountId_dueAt_idx" 
ON project_tasks("companyId", "accountId", "dueAt");
```

**Step 2:** Regenerate Prisma client
```bash
npx prisma generate
```

**Step 3:** Uncomment accountId in the API
In `app/api/my-work/tasks/route.ts`, find line ~79 and uncomment:
```typescript
accountId: accountId || undefined,
```

**Step 4:** Restart the dev server
```bash
npm run dev
```

---

## Expected Results After Fix

✅ **Memos:**
- Create memos successfully
- See them listed on `/my-work/memos`
- Edit and delete memos
- Memos appear in Dashboard

✅ **Tasks:**
- Create tasks with associated project/account
- accountId field properly saved
- Tasks appear in Dashboard
- Task checkbox works (already fixed)

---

## Appendix: Memos Page Code

Create file: `app/my-work/memos/page.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../components/AuthProvider';
import MobileNav from '../../components/MobileNav';
import ProfileMenu from '../../components/ProfileMenu';

interface Memo {
  id: number;
  title: string;
  memoText: string;
  createdAt: string;
  scope: string;
  tags?: string;
}

export default function MemosPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [memos, setMemos] = useState<Memo[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [limit] = useState(10);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    fetchMemos();
  }, [user, currentPage]);

  const fetchMemos = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/my-work/memos?page=${currentPage}&limit=${limit}`);
      
      if (res.status === 401) {
        logout();
        router.push('/login');
        return;
      }

      if (res.ok) {
        const result = await res.json();
        setMemos(result.data || []);
        if (result.pagination) {
          setTotalPages(result.pagination.totalPages);
          setTotalRecords(result.pagination.total);
        }
      }
    } catch (error) {
      console.error('Error fetching memos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this memo?')) return;

    try {
      setDeleting(id);
      const res = await fetch(`/api/my-work/memos/${id}`, { method: 'DELETE' });

      if (res.ok) {
        setMemos(memos.filter((m) => m.id !== id));
        if (memos.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        } else {
          fetchMemos();
        }
      } else {
        alert('Failed to delete memo');
      }
    } catch (error) {
      console.error('Error deleting memo:', error);
      alert('Error deleting memo');
    } finally {
      setDeleting(null);
    }
  };

  const handleEdit = (id: number) => {
    router.push(`/my-work/memos/${id}`);
  };

  return (
    <div className="flex">
      <MobileNav />

      <div className="flex-1 lg:ml-0 pt-16 lg:pt-0">
        <div className="flex justify-between items-center p-4 lg:p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold">Memos</h1>
          <div className="flex gap-4">
            <button
              onClick={() => router.push('/my-work/create')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
            >
              + New Memo
            </button>
            <ProfileMenu />
          </div>
        </div>

        <div className="p-4 lg:p-6">
          {loading ? (
            <div className="text-center py-8">Loading memos...</div>
          ) : memos.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No memos yet</p>
              <button
                onClick={() => router.push('/my-work/create')}
                className="text-blue-600 hover:underline mt-2"
              >
                Create your first memo
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {memos.map((memo) => (
                <div key={memo.id} className="bg-white rounded-lg shadow p-4 hover:shadow-md transition">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{memo.title || 'Untitled'}</h3>
                      <p className="text-gray-600 mt-2 line-clamp-2">{memo.memoText}</p>
                      <div className="flex gap-3 mt-3 text-sm text-gray-500">
                        <span>{new Date(memo.createdAt).toLocaleDateString()}</span>
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">
                          {memo.scope || 'PERSONAL'}
                        </span>
                        {memo.tags && <span>{memo.tags}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(memo.id)}
                        className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(memo.id)}
                        disabled={deleting === memo.id}
                        className="px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
                      >
                        {deleting === memo.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded font-medium ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 text-sm text-gray-500 text-center">
            {totalRecords > 0 && (
              <p>
                Showing {(currentPage - 1) * limit + 1} to{' '}
                {Math.min(currentPage * limit, totalRecords)} of {totalRecords} memos
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## Files Changed

| File | Change | Status |
|------|--------|--------|
| `prisma/schema.prisma` | Added `accountId` to ProjectTask, added reverse relation to Account | ✅ Done |
| `app/api/my-work/tasks/route.ts` | Commented out accountId save (temporary workaround) | ✅ Done |
| `app/my-work/memos/page.tsx` | **NEW** - Memos list page | 📝 Pending (manual creation) |
| `app/my-work/create/page.tsx` | Update redirect logic for memos | 📝 Pending |
| `app/components/Navigation.tsx` | Add Memos link | 📝 Pending |
| Database | Add accountId column and indexes | ⚠️ Requires SQL execution |

---

## Next Steps

1. ✅ Create `/my-work/memos/page.tsx` with provided code
2. ✅ Update create page redirect logic
3. ✅ Update navigation to include Memos
4. ⚠️ Execute SQL migration for accountId (requires DB access)
5. ✅ Uncomment accountId line in task API
6. ✅ Restart dev server

**After these steps:**
- ✅ Memos will show up on `/my-work/memos`
- ✅ Tasks will save with accountId properly
- ✅ Dashboard will show correct memo/task counts
