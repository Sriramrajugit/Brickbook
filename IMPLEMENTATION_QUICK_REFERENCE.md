# My Work Module - Implementation Quick Reference

## Architecture Changes

### Before
```
Dashboard (/)                           My Work (/my-work)
├── Accounts                           ├── Dashboard Tab ❌ (REMOVED)
├── Transactions                       ├── Create Entry Tab
├── Payroll                            ├── My Tasks Tab
├── Attendance                         │   └── Shows only TASKS
├── Reports                            ├── Reminders Tab
└── [No My Work Stats]                 └── [Stats duplicated]
```

### After
```
Dashboard (/)                           My Work (/my-work)
├── My Work Stats Card ✅               ├── Create Entry Tab
│  ├── Total Tasks                     ├── My Tasks Tab
│  ├── Completed                       │   ├── TASK items (blue badge)
│  ├── Pending                         │   └── MEMO items (purple badge)
│  └── Overdue                         ├── Reminders Tab
├── "+ New Task" link                  └── [All stats in Dashboard]
├── Accounts
├── Transactions
├── Payroll
├── Attendance
└── Reports
```

## Key UI Changes

### 1. Main Dashboard - New My Work Section
```
┌─────────────────────────────────────────────────────────────┐
│ My Work                                      + New Task       │
├──────────────┬──────────────┬──────────────┬────────────────┤
│      📊      │      ✅      │      ⏳      │      ⏱️        │
│      12      │       8      │       4      │        2       │
│ Total Tasks  │  Completed   │   Pending    │    Overdue     │
└──────────────┴──────────────┴──────────────┴────────────────┘
```

### 2. My Work / Create Entry - Account Selector
```
Before:
  ┌─────────────────────────┐
  │ Type: TASK / REMINDER   │
  │ Scope: Personal / Project
  └─────────────────────────┘

After:
  ┌─────────────────────────────────────────┐
  │ Type: TASK / REMINDER / MEMO            │
  │ Project/Account: [Dropdown List]        │
  │   - Project A                           │
  │   - Project B                           │
  │   - Project C                           │
  └─────────────────────────────────────────┘
```

### 3. My Work / My Tasks - Mixed List with Badges
```
Before:                              After:
┌──────────────────────────────┐    ┌────────────────────────────────────────────────┐
│ ✓ Build new feature          │    │ ✓ [✓ TASK] Build new feature                  │
│ Priority: HIGH               │    │ HIGH | Due: Jan 15, 2024 | PROJECT              │
│ Due: Jan 15, 2024            │    │                                                │
│ Status: IN_PROGRESS          │    │ IN_PROGRESS                                    │
├──────────────────────────────┤    ├────────────────────────────────────────────────┤
│ (No memos shown)             │    │ ✓ [📝 MEMO] Meeting notes from standup         │
│                              │    │ Jan 14, 2024                                   │
│                              │    │ OPEN                                           │
├──────────────────────────────┤    ├────────────────────────────────────────────────┤
│ ✓ Code review                │    │ ✓ [✓ TASK] Code review                         │
│ Priority: MEDIUM             │    │ MEDIUM | Due: Jan 20, 2024 | PROJECT           │
│ Due: Jan 20, 2024            │    │ COMPLETED                                      │
│ Status: COMPLETED            │    └────────────────────────────────────────────────┘
└──────────────────────────────┘
```

## Code Examples

### Account-Based Task Creation
```typescript
// Form input
<select name="accountId" value={formData.accountId} onChange={handleChange}>
  <option value="">Select an account</option>
  {accounts.map((account) => (
    <option key={account.id} value={account.id}>
      {account.name}
    </option>
  ))}
</select>

// API payload
const payload = {
  ...formData,
  accountId: parseInt(formData.accountId),
  scope: 'PROJECT'  // Auto-set
}
```

### Mixed Tasks & Memos Display
```typescript
// Fetch both
const [tasksRes, memosRes] = await Promise.all([
  fetch(`/api/my-work/tasks?page=${page}`),
  fetch(`/api/my-work/memos?page=${page}`)
])

// Merge & sort
const allItems = [...tasks, ...memos]
  .map(item => ({ ...item, itemType: item.description ? 'TASK' : 'MEMO' }))
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

// Display with badge
{item.itemType === 'TASK' ? '✓ TASK' : '📝 MEMO'}
```

## Navigation Changes

### Desktop Sidebar
```
📊 Dashboard
📋 Transactions
💼 Accounts
👥 Employees & Partners
📅 Attendance
💰 Payroll
📊 Reports
👉 My Work  ← (Moved, now before Master section)
👤 Users
─────────────── Master
⚙️ Settings
📋 Audit Trail
🛡️ Admin Panel
```

### Mobile Menu (Hamburger)
```
📊 Dashboard
📋 Transactions
💼 Accounts
👥 Employees & Partners
📅 Attendance
💰 Payroll
📊 Reports
👉 My Work  ← (Shows in menu)
  ➕ Create Entry
  ✓ My Tasks
  🔔 Reminders
─────────────── Master
👤 Users
⚙️ Settings
```

## State Management Pattern

### My Work Page (Updated)
```typescript
interface WorkItem {
  id: number
  title: string
  status: string
  createdAt: string
  itemType: 'TASK' | 'MEMO'  // ← Discriminator
}

type State = Task & { itemType: 'TASK' } | Memo & { itemType: 'MEMO' }
```

### Account Selection (Updated)
```typescript
interface Account {
  id: number
  name: string
}

const [accounts, setAccounts] = useState<Account[]>([])
const [accountsLoading, setAccountsLoading] = useState(false)

// In form
<select required={formData.itemType === 'TASK'} disabled={accountsLoading}>
```

## API Interaction

### Creating a Task (New)
```
POST /api/my-work/tasks
{
  itemType: 'TASK',
  title: 'Build feature',
  description: '...',
  priority: 'HIGH',
  dueAt: '2024-01-15',
  accountId: 42,              ← NEW: Account ID
  scope: 'PROJECT'            ← AUTO-SET
}
```

### Fetching Tasks & Memos (New)
```
// Tasks
GET /api/my-work/tasks?page=1&limit=10

// Memos
GET /api/my-work/memos?page=1&limit=10

// Both fetched in parallel, merged, and sorted
```

## Responsive Behavior

### Mobile (< 640px)
- My Work section: 1 column (stacks vertically)
- Task list: Full width, scrollable
- Badges: Text labels with emoji
- Account dropdown: Native select on mobile

### Tablet (640px - 1024px)
- My Work section: 2 columns
- Task list: Full width, optimized spacing
- Side-by-side text and badges

### Desktop (> 1024px)
- My Work section: 4 columns (full grid)
- Task list: Left sidebar + content area
- Badges: Side-by-side with title

## Testing Scenarios

1. **Create Task with Account**
   - Select Type: TASK
   - Choose Account from dropdown ✓
   - Fill details and submit
   - Verify appears with account scope in My Tasks

2. **Create Memo (No Account)**
   - Select Type: MEMO
   - Account field should NOT appear
   - Fill details and submit
   - Verify appears with MEMO badge in My Tasks

3. **View Mixed List**
   - Mix of TASK (blue badge) and MEMO (purple badge)
   - Tasks show priority/due date
   - Memos show creation date
   - Sort order: newest first

4. **Dashboard Stats**
   - Create tasks
   - Verify count increases in Dashboard My Work section
   - Verify COMPLETED/PENDING/OVERDUE calculations

## Performance Considerations

- My Work stats fetch on Dashboard load (single API call with limit=100)
- Tasks/Memos pages fetch both APIs in parallel (Promise.all)
- Pagination merges both results intelligently
- Minimal re-renders with proper React hooks usage
- Lazy loading of accounts list on create page

## Backward Compatibility

- `/my-work/dashboard` page still exists but no longer in menu
- Old scope-based tasks can still be viewed (scope field preserved)
- Existing memos display unchanged
- API remains backward compatible
