# 🔍 DEBUG: Attendance Filter - Both Monthly and Daily Show Same Employees

## Issue
Both the Monthly and Daily filters display the same employees instead of filtering them separately.

---

## 🎯 Root Cause Analysis

The problem is likely one of these:

1. **Database Issue**: Employee `salaryFrequency` values are `NULL` or inconsistent
2. **API Issue**: API not returning `salaryFrequency` field correctly
3. **Data Issue**: All employees have the same `salaryFrequency` value (e.g., all 'M')
4. **Logic Issue**: Filter logic not matching the actual data format

---

## 🔧 Diagnostic Steps

### Step 1: Check Browser Console
1. Open your browser's Developer Tools (F12)
2. Go to **Console** tab
3. Refresh the Attendance page
4. Look for log messages starting with:
   - 🔍 DEBUG - Employee salary frequencies:
   - Followed by each employee's salary frequency

**Expected Output:**
```
🔍 DEBUG - Employee salary frequencies:
  Ravi: salaryFrequency = "D" (type: string)
  John: salaryFrequency = "M" (type: string)
  Balaji: salaryFrequency = "D" (type: string)
  Peter: salaryFrequency = "M" (type: string)
  Murugan: salaryFrequency = "D" (type: string)
```

### Step 2: Try Clicking Filters
1. Click **Daily** button
2. Check console for messages like:
   - ❌ Ravi: "M" != D/Daily (means it was filtered out)
   - Or nothing (means it passed the filter)

**Expected Behavior:**
- When you click **Daily**: Only employees with salaryFrequency = "D" should show
- When you click **Monthly**: Only employees with salaryFrequency = "M" should show

---

## 🚨 Common Issues & Fixes

### Issue 1: All Employees Have Same Salary Frequency
**Symptom**: Console shows all employees have "M" or all have "D"

**Fix**: Update employees to have correct salary frequency:
```sql
-- Check current values
SELECT id, name, salaryFrequency FROM employees WHERE companyId = YOUR_COMPANY_ID;

-- Set some to daily (D)
UPDATE employees SET salaryFrequency = 'D' WHERE id IN (1, 3, 5) AND companyId = YOUR_COMPANY_ID;

-- Set some to monthly (M)
UPDATE employees SET salaryFrequency = 'M' WHERE id IN (2, 4, 6) AND companyId = YOUR_COMPANY_ID;
```

### Issue 2: Salary Frequency is NULL
**Symptom**: Console shows `salaryFrequency = "null"`

**Fix**: Set default values:
```sql
UPDATE employees SET salaryFrequency = 'M' WHERE salaryFrequency IS NULL AND companyId = YOUR_COMPANY_ID;
```

### Issue 3: Inconsistent Values (lowercase/uppercase/spaces)
**Symptom**: Console shows values like "d", "daily", " D ", "MONTHLY", etc.

**Fix**: Standardize to uppercase 'D' or 'M':
```sql
-- PostgreSQL - normalize to uppercase
UPDATE employees 
SET salaryFrequency = UPPER(TRIM(salaryFrequency)) 
WHERE companyId = YOUR_COMPANY_ID;

-- Then convert to standardized format
UPDATE employees SET salaryFrequency = 'D' WHERE salaryFrequency = 'DAILY' AND companyId = YOUR_COMPANY_ID;
UPDATE employees SET salaryFrequency = 'M' WHERE salaryFrequency = 'MONTHLY' AND companyId = YOUR_COMPANY_ID;
```

### Issue 4: Filter Logic Mismatch
**Symptom**: Console shows correct values but filter still doesn't work

**Fix**: Check if the values are exactly 'D' or 'M', not 'Daily' or 'Monthly':
```typescript
// Current filter logic handles both:
if (salaryFrequencyFilter === 'D') return emp.salaryFrequency === 'D' || emp.salaryFrequency === 'Daily'
if (salaryFrequencyFilter === 'M') return emp.salaryFrequency === 'M' || emp.salaryFrequency === 'Monthly'
```

---

## 📊 Verification Queries

### Check Current Salary Frequency Values
```sql
-- PostgreSQL
SELECT DISTINCT salaryFrequency, COUNT(*) as count
FROM employees 
WHERE companyId = YOUR_COMPANY_ID AND partnerType = 'Employee' AND status = 'Active'
GROUP BY salaryFrequency;

-- Expected output:
-- salaryFrequency | count
-- D               | 3
-- M               | 2
```

### Check Individual Employees
```sql
SELECT id, name, salaryFrequency, partnerType, status
FROM employees 
WHERE companyId = YOUR_COMPANY_ID AND partnerType = 'Employee'
ORDER BY name;
```

---

## ✅ Solution Steps

### If Issue is Database Values:

**Option 1: Quick SQL Fix**
```sql
-- PostgreSQL - Set alternating pattern
-- Daily: Ravi, Balaji, Murugan
-- Monthly: John, Peter

UPDATE employees SET salaryFrequency = 'D' WHERE name = 'Ravi' AND companyId = YOUR_COMPANY_ID;
UPDATE employees SET salaryFrequency = 'M' WHERE name = 'John' AND companyId = YOUR_COMPANY_ID;
UPDATE employees SET salaryFrequency = 'D' WHERE name = 'Balaji' AND companyId = YOUR_COMPANY_ID;
UPDATE employees SET salaryFrequency = 'M' WHERE name = 'Peter' AND companyId = YOUR_COMPANY_ID;
UPDATE employees SET salaryFrequency = 'D' WHERE name = 'Murugan' AND companyId = YOUR_COMPANY_ID;
```

**Option 2: Use Prisma Studio**
```bash
npx prisma studio
# Then manually edit each employee's salaryFrequency field
```

**Option 3: Create Manual Data Fix Script**
```bash
npm run seed  # If you have a seed script that sets correct values
```

### If Issue is Code/Logic:

The debug logs will show you exactly what values are being compared. If needed, we can adjust the filter logic to handle additional formats.

---

## 🧪 Testing After Fix

1. Clear browser cache (Ctrl+Shift+R)
2. Reload Attendance page
3. Check console for updated salary frequency values
4. Click **Daily** - should show only daily employees
5. Click **Monthly** - should show only monthly employees
6. Click **All Employees** - should show everyone

---

## 📋 Checklist

- [ ] Opened browser DevTools (F12)
- [ ] Looked at Console tab
- [ ] Saw "🔍 DEBUG - Employee salary frequencies:" messages
- [ ] Noted the actual values for each employee
- [ ] Identified if values are mixed (D and M) or uniform (all D or all M)
- [ ] If mixed: Filter should work after page reload
- [ ] If uniform: Need to update database values
- [ ] Tried clearing cache (Ctrl+Shift+R)
- [ ] Tried refreshing page

---

## 🎯 Next Steps

**Please check your console logs and:**
1. **Copy the exact output** from the console (the salary frequency values)
2. **Tell me what you see** for each employee
3. **I can then provide exact SQL** to fix the data

---

## 💡 Example Console Output (Healthy Case)

```
🔍 DEBUG - Employee salary frequencies:
  Ravi: salaryFrequency = "D" (type: string)
  John: salaryFrequency = "M" (type: string)
  Balaji: salaryFrequency = "D" (type: string)
  Peter: salaryFrequency = "M" (type: string)
  Murugan: salaryFrequency = "D" (type: string)
```

Then when clicking Daily:
```
❌ John: "M" != D/Daily
❌ Peter: "M" != D/Daily
```
(Only monthly employees are logged as not matching, which is correct)

---

## 🚨 Common Mistake

Don't confuse:
- **Column/Field Name**: `salaryFrequency` (the database field)
- **Column Value**: `'D'`, `'M'`, `'Daily'`, `'Monthly'` (the actual values stored)

The filter checks the **VALUES**, not the name!

---

## 📞 Need Help?

Share the console output and I can help you:
1. Fix the database values
2. Adjust the filter logic if needed
3. Verify the fix works

Happy debugging! 🔍
