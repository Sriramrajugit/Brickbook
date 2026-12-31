# Copy-Paste Ready Solutions

## 1. SQL MIGRATION - Add accountId to Tasks

**Where to run:** PostgreSQL client (pgAdmin, DBeaver, Terminal, etc.)

```sql
-- Step 1: Add accountId column to project_tasks table
ALTER TABLE project_tasks 
ADD COLUMN "accountId" INTEGER;

-- Step 2: Add foreign key constraint
ALTER TABLE project_tasks
ADD CONSTRAINT "project_tasks_accountId_fkey"
FOREIGN KEY ("accountId") REFERENCES accounts(id) ON DELETE SET NULL;

-- Step 3: Create index for performance
CREATE INDEX "project_tasks_companyId_accountId_dueAt_idx" 
ON project_tasks("companyId", "accountId", "dueAt");

-- Done! You can now proceed to Step 2 (Prisma generate)
```

---

## 2. CREATE FILE: app/my-work/memos/page.tsx

**How to create:**
1. In VS Code, right-click on `app/my-work/`
2. Select "New Folder"
3. Name it: `memos`
4. Right-click on the new `memos` folder
5. Select "New File"
6. Name it: `page.tsx`
7. Copy everything below into that file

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

## 3. FIX: Uncomment accountId in Task API

**File:** `app/api/my-work/tasks/route.ts`

**Find this (around line 75-85):**
```typescript
    const task = await prisma.projectTask.create({
      data: {
        companyId: user.companyId,
        createdBy: user.id,
        assignedTo: user.id,
        title,
        description,
        priority,
        dueAt: dueAt ? new Date(dueAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        itemType: 'TASK',
        status: 'OPEN',
        // accountId temporarily removed - add after running SQL migration
        // accountId: accountId || undefined,
        scope,
        siteId: siteId ? parseInt(siteId) : undefined,
      },
    });
```

**Replace with:**
```typescript
    const task = await prisma.projectTask.create({
      data: {
        companyId: user.companyId,
        createdBy: user.id,
        assignedTo: user.id,
        title,
        description,
        priority,
        dueAt: dueAt ? new Date(dueAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        itemType: 'TASK',
        status: 'OPEN',
        accountId: accountId || undefined,
        scope,
        siteId: siteId ? parseInt(siteId) : undefined,
      },
    });
```

Just **uncomment** line 14 (the accountId line)

---

## Step-by-Step Execution

### PART A (No database needed - 2 min)
```
1. Create /app/my-work/memos/page.tsx with the code above
2. Refresh browser
3. Navigate to /my-work/memos
4. Create a memo - it should now appear!
```

### PART B (Database needed - 5 min)
```
1. Open PostgreSQL client (pgAdmin/DBeaver/Terminal)
2. Copy-paste the SQL migration above
3. Run command: npx prisma generate
4. Open app/api/my-work/tasks/route.ts
5. Uncomment the accountId line (line ~79)
6. Restart: npm run dev
7. Create a task with account - should work!
```

---

## Verification Checklist

After completing PART A:
- [ ] `/my-work/memos` page exists
- [ ] Can create a memo
- [ ] Memo appears in list immediately
- [ ] Can delete memo
- [ ] Can edit memo (button works)

After completing PART B:
- [ ] Can create task with account
- [ ] No "Unknown argument `accountId`" error
- [ ] Task appears on Dashboard
- [ ] Can check task completion
- [ ] Can snooze reminders

---

## Troubleshooting

**Q: Memos page shows but can't create memos**
A: The API is working (you created many before). Just check the create form is sending the data correctly.

**Q: Still getting "Unknown argument accountId" after uncommenting**
A: Run `npx prisma generate` again - the client wasn't regenerated

**Q: SQL migration fails**
A: Check that the column doesn't already exist. If it does, ignore the error and continue.

**Q: Memos page 404**
A: Make sure you created the file at exactly: `app/my-work/memos/page.tsx`

---

## Success Indicators

✅ **Memos working:** Can see memo in `/my-work/memos`
✅ **Tasks working:** Can create task with account without error
✅ **Dashboard:** Shows correct memo/task counts
✅ **Interactions:** Checkbox, snooze, delete all work
