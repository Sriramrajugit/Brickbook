# 📊 Attendance Filtering - Visual Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ATTENDANCE PAGE (Frontend)                   │
│                                                                 │
│  ┌────────────────────────────────────────────────────────────┐│
│  │ State Management                                           ││
│  │ ┌──────────────────────────────────────────────────────┐  ││
│  │ │ const [salaryFrequencyFilter, setSalaryFrequency    │  ││
│  │ │   Filter] = useState<'ALL' | 'D' | 'M'>('ALL')     │  ││
│  │ └──────────────────────────────────────────────────────┘  ││
│  └────────────────────────────────────────────────────────────┘│
│                              ↑                                   │
│                              │                                   │
│  ┌────────────────────────────────────────────────────────────┐│
│  │ Filter UI Buttons (Lines 234-269)                        ││
│  │ ┌──────────────┐ ┌───────┐ ┌───────┐                     ││
│  │ │All Employees │ │📆Daily│ │📅Month│ → setState('D'/'M') ││
│  │ └──────────────┘ └───────┘ └───────┘                     ││
│  └────────────────────────────────────────────────────────────┘│
│                              ↑                                   │
│                              │                                   │
│  ┌────────────────────────────────────────────────────────────┐│
│  │ Employee Count Badge (Lines 271-278)                     ││
│  │ "Showing 5 employee(s)" ← Dynamic count updates         ││
│  └────────────────────────────────────────────────────────────┘│
│                              ↑                                   │
│          ┌───────────────────┴───────────────────┐             │
│          │                                       │             │
│          ↓                                       ↓             │
│  ┌──────────────────────┐             ┌──────────────────────┐│
│  │ MARK ATTENDANCE      │             │ RECENT RECORDS       ││
│  │ (Lines 280-287)      │             │ TABLE                ││
│  │ Filter Logic:        │             │ (Lines 418-456)      ││
│  │ 1. .filter(...       │             │ Filter Logic:        ││
│  │    partnerType===    │             │ Same as left         ││
│  │    'Employee')       │             │ + match employee ID  ││
│  │ 2. .filter(...       │             │                      ││
│  │    salaryFrequency)  │             │ Shows only matching  ││
│  │                      │             │ attendance records   ││
│  │ Display filtered     │             │                      ││
│  │ employees with       │             │ Updates automatically│
│  │ attendance markers   │             │ when filter changes  ││
│  └──────────────────────┘             └──────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌──────────────────────────────────────────┐
        │ Backend API (/api/attendance)           │
        │                                          │
        │ Already filters:                         │
        │ ✓ partnerType === 'Employee'           │
        │ ✓ companyId (tenant isolation)         │
        │ ✓ date range filtering                 │
        └──────────────────────────────────────────┘
```

---

## 🔄 Filter Flow Diagram

```
START
  │
  ├─→ User loads Attendance page
  │   └─→ salaryFrequencyFilter = 'ALL' (default)
  │       └─→ All active employees displayed
  │
  ├─→ User clicks "📆 Daily" button
  │   └─→ setSalaryFrequencyFilter('D')
  │       └─→ React re-renders
  │           └─→ Employee list filter logic runs:
  │               ├─ Check: emp.partnerType === 'Employee' ✓
  │               └─ Check: emp.salaryFrequency === 'D' || 'Daily' ✓
  │                   └─→ Show employee
  │           └─→ Count badge updates
  │           └─→ Recent records filter runs (same logic)
  │               └─→ Show only matching records
  │
  ├─→ User clicks "📅 Monthly" button  
  │   └─→ setSalaryFrequencyFilter('M')
  │       └─→ [Same re-render cycle as above]
  │           └─→ Now filters for 'M' || 'Monthly'
  │
  ├─→ User clicks "All Employees" button
  │   └─→ setSalaryFrequencyFilter('ALL')
  │       └─→ [Same re-render cycle]
  │           └─→ Returns all matching employees
  │
  └─→ END
```

---

## 🎯 Data Filtering Pipeline

```
Raw Employee Data from API
│
├─→ Filter 1: partnerType === 'Employee'
│   ├─ PASS: Employee, Daily salary → Continue
│   ├─ PASS: Employee, Monthly salary → Continue
│   ├─ FAIL: Supplier → Remove
│   └─ FAIL: Contractor → Remove
│
├─→ Filter 2: Salary Frequency (based on selected filter)
│   │
│   ├─ If Filter = 'ALL':
│   │   ├─ PASS: Daily employee → Display
│   │   └─ PASS: Monthly employee → Display
│   │
│   ├─ If Filter = 'D':
│   │   ├─ PASS: salaryFrequency === 'D' → Display
│   │   ├─ PASS: salaryFrequency === 'Daily' → Display
│   │   └─ FAIL: salaryFrequency === 'M' → Remove
│   │
│   └─ If Filter = 'M':
│       ├─ PASS: salaryFrequency === 'M' → Display
│       ├─ PASS: salaryFrequency === 'Monthly' → Display
│       └─ FAIL: salaryFrequency === 'D' → Remove
│
└─→ Display Filtered Employees
```

---

## 📊 UI State Transitions

```
┌──────────────────────────────────────────────────────────────┐
│ Initial Load: salaryFrequencyFilter = 'ALL'                 │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ [All Employees] [📆 Daily] [📅 Monthly]              │  │
│ │   (SELECTED)       (available) (available)            │  │
│ │                                                        │  │
│ │ Showing 15 employee(s)                                │  │
│ │                                                        │  │
│ │ ✓ John - Daily      | ✓ Sarah - Monthly              │  │
│ │ ✓ Mike - Daily      | ✓ Lisa - Monthly               │  │
│ │ ✓ Alex - Daily      | ✓ Tom - Monthly                │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
              ↓ Click 📆 Daily ↓
┌──────────────────────────────────────────────────────────────┐
│ State Update: salaryFrequencyFilter = 'D'                   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ [All Employees] [📆 Daily] [📅 Monthly]              │  │
│ │   (available)      (SELECTED) (available)             │  │
│ │                                                        │  │
│ │ Showing 8 employee(s)                                 │  │
│ │                                                        │  │
│ │ ✓ John - Daily      | ✓ Mike - Daily                 │  │
│ │ ✓ Alex - Daily      | ✓ Bob - Daily                  │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
              ↓ Click 📅 Monthly ↓
┌──────────────────────────────────────────────────────────────┐
│ State Update: salaryFrequencyFilter = 'M'                   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐  │
│ │ [All Employees] [📆 Daily] [📅 Monthly]              │  │
│ │   (available)      (available) (SELECTED)             │  │
│ │                                                        │  │
│ │ Showing 7 employee(s)                                 │  │
│ │                                                        │  │
│ │ ✓ Sarah - Monthly   | ✓ Lisa - Monthly               │  │
│ │ ✓ Tom - Monthly     | ✓ Jane - Monthly               │  │
│ └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔐 Filtering Logic Comparison

```
┌─────────────────┬─────────────────┬──────────────────┐
│ Filter Type     │ Employees Shown │ Always Excluded  │
├─────────────────┼─────────────────┼──────────────────┤
│ ALL             │ Daily + Monthly │ Supplier         │
│                 │                 │ Contractor       │
│                 │                 │ Inactive         │
├─────────────────┼─────────────────┼──────────────────┤
│ Daily (D)       │ Only Daily      │ Supplier         │
│                 │                 │ Contractor       │
│                 │                 │ Inactive         │
│                 │                 │ Monthly          │
├─────────────────┼─────────────────┼──────────────────┤
│ Monthly (M)     │ Only Monthly    │ Supplier         │
│                 │                 │ Contractor       │
│                 │                 │ Inactive         │
│                 │                 │ Daily            │
└─────────────────┴─────────────────┴──────────────────┘
```

---

## 📱 Responsive Layout

### Mobile View (< 768px)
```
┌─────────────────────────┐
│ Attendance              │
├─────────────────────────┤
│ Select Date:            │
│ [Date Input]            │
│                         │
│ Filter by Salary Type:  │
│ ┌─────────────────────┐ │
│ │  All Employees      │ │  Stacked
│ ├─────────────────────┤ │  Vertically
│ │  📆 Daily           │ │
│ ├─────────────────────┤ │
│ │  📅 Monthly         │ │
│ └─────────────────────┘ │
│                         │
│ Showing 5 employee(s)   │
│                         │
│ ┌─────────────────────┐ │
│ │ [Employee Card]     │ │
│ │ John - Daily        │ │
│ │ [Present] [OT]...   │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

### Desktop View (≥ 768px)
```
┌─────────────────────────────────────────────┐
│ Attendance                                  │
├─────────────────────────────────────────────┤
│ Select Date: [Input]                        │
│                                             │
│ Filter by Salary Type:                      │
│ [All Employees] [📆 Daily] [📅 Monthly]   │
│                                             │
│ Showing 5 employee(s)                       │
│                                             │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│ │Employee 1│ │Employee 2│ │Employee 3│    │
│ │Daily     │ │Daily     │ │Daily     │    │
│ │...       │ │...       │ │...       │    │
│ └──────────┘ └──────────┘ └──────────┘    │
└─────────────────────────────────────────────┘
```

---

## 🧵 Component Hierarchy

```
Attendance Page
  ├─ MobileNav
  ├─ ProfileMenu
  ├─ Permission Warning (if Guest)
  │
  ├─ Mark Attendance Section
  │   ├─ Date Input
  │   ├─ Filter Buttons Group
  │   │   ├─ All Employees Button
  │   │   ├─ Daily Button
  │   │   └─ Monthly Button
  │   ├─ Count Badge
  │   └─ Employee Cards (Filtered)
  │       ├─ Employee Name + Salary Badge
  │       ├─ Current Status Display
  │       └─ Radio Buttons (Present/OT/Absent)
  │
  └─ Recent Records Section
      ├─ Table Header
      ├─ Filtered Records
      │   ├─ Employee Name
      │   ├─ Date
      │   └─ Status Badge
      └─ Empty State (if no records)
```

---

## 🎯 Key Decision Points

```
User Action
    │
    ├─→ Click Filter Button?
    │   │
    │   ├─ YES → Update salaryFrequencyFilter state
    │   │          │
    │   │          ├─→ Re-render triggered
    │   │          │
    │   │          ├─→ Apply filters to employee list
    │   │          │
    │   │          ├─→ Update count badge
    │   │          │
    │   │          └─→ Apply filters to records table
    │   │
    │   └─ NO → Mark attendance
    │       │
    │       └─→ Save to database
    │
    └─→ Continue...
```

---

## 🌳 Filtering Algorithm Tree

```
Employee Object
    │
    ├─ Check 1: partnerType === 'Employee'?
    │   │
    │   ├─ NO → EXCLUDE (Supplier/Contractor)
    │   │
    │   └─ YES → Continue to Check 2
    │
    └─ Check 2: Salary Frequency Match?
        │
        ├─ Filter = 'ALL'?
        │   ├─ YES → INCLUDE (All employees)
        │   └─ NO → Go to next check
        │
        ├─ Filter = 'D'?
        │   ├─ YES + (salaryFreq = 'D' || 'Daily') → INCLUDE
        │   ├─ YES + (salaryFreq = 'M' || 'Monthly') → EXCLUDE
        │   └─ NO → Go to next check
        │
        ├─ Filter = 'M'?
        │   ├─ YES + (salaryFreq = 'M' || 'Monthly') → INCLUDE
        │   ├─ YES + (salaryFreq = 'D' || 'Daily') → EXCLUDE
        │   └─ NO → Continue
        │
        └─ DEFAULT → EXCLUDE (should not reach)

RESULT: INCLUDE or EXCLUDE employee from display
```

---

## 📈 Performance Characteristics

```
Operation                  │ Time        │ Complexity
─────────────────────────────────────────────────────
Load employees from API    │ ~500-1000ms │ O(n)
Initial page render        │ ~100ms      │ O(n)
Click filter button        │ ~10-50ms    │ O(n)
Apply employee filter      │ ~5-20ms     │ O(n)
Apply records filter       │ ~5-20ms     │ O(m) where m=records
Update UI                  │ ~20-50ms    │ O(1)
─────────────────────────────────────────────────────

Total Per Filter Change: ~30-100ms (imperceptible to user)
No additional API calls required!
```

---

## ✨ This diagram shows the complete architecture of the attendance filtering system!
