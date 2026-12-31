# Requirement Document: Category Type Enhancement with Package-Based Access Control

**Date**: 2026-10-25  
**Module**: Bills & Invoices + Category Master  
**Status**: Pre-Implementation (Pending Review)

---

## 1. Problem Statement

### Current Gap Identified
- Bills & Invoices module is **only available** for `STRUCTURE` and `LANDMARK` packages
- Categories will have a new `categoryType` field with values: `T` (Transaction) and `I` (Invoice)
- **Issue**: Companies on `FOUNDATION` package should NOT be able to:
  - Create categories with type `I` (Invoice)
  - See categories with type `I`
  - Access Bills & Invoices functionality

### Why This Matters
- **Data Integrity**: FOUNDATION customers shouldn't create invoice categories they can't use
- **Feature Parity**: Invoice categories should only exist if the company has paid for Bills & Invoices
- **UI/UX Clarity**: Don't confuse users with features they don't have access to
- **Cost/Compliance**: Prevent accidental feature usage outside their package tier

---

## 2. Requirements Overview

### 2.1 Core Enhancement
**Add Category Segregation by Type:**
```
Category.categoryType = 'T' | 'I'
  - T = Transaction (available to all packages)
  - I = Invoice (only STRUCTURE & LANDMARK)
```

### 2.2 Package-Based Access Control

#### FOUNDATION Package
- ✅ Can create categories with type **T** only
- ❌ Cannot create categories with type **I**
- ❌ Cannot see categories with type **I**
- ❌ Cannot access Bills & Invoices module (already gated)

#### STRUCTURE Package
- ✅ Can create categories with type **T**
- ✅ Can create categories with type **I**
- ✅ Can see categories with type **T** and **I**
- ✅ Can access Bills & Invoices module

#### LANDMARK Package
- ✅ Can create categories with type **T**
- ✅ Can create categories with type **I**
- ✅ Can see categories with type **T** and **I**
- ✅ Can access Bills & Invoices module

---

## 3. Detailed Requirements

### 3.1 Database Level

#### Category Table
**New Column**: `categoryType`
```typescript
// In Prisma schema
model Category {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  companyId   Int
  categoryType CategoryType @default(TRANSACTION)  // NEW
  company     Company  @relation(fields: [companyId], references: [id])
  transactions Transaction[]
  bills       PartnerBill[]  // NEW relation
  
  @@unique([name, companyId])
  @@index([companyId])
  @@index([categoryType])  // Index for filtering
}

enum CategoryType {
  TRANSACTION  // T - for Transactions
  INVOICE      // I - for Bills & Invoices
}
```

#### PartnerBill Table
**New Column**: `categoryId`
```typescript
// In Prisma schema
model PartnerBill {
  id          Int      @id @default(autoincrement())
  billNumber  String
  amount      Decimal
  categoryId  Int?     // NEW - optional
  companyId   Int
  // ... existing fields ...
  category    Category? @relation(fields: [categoryId], references: [id])
  company     Company  @relation(fields: [companyId], references: [id])
}
```

### 3.2 API Level

#### GET /api/categories
**Query Parameters** (new):
```
GET /api/categories?type=T  // Only Transaction categories
GET /api/categories?type=I  // Only Invoice categories
GET /api/categories        // Both (if user has STRUCTURE+ package)
```

**Logic**:
- If company package is `FOUNDATION`: Automatically filter to type=T, ignore type=I parameter
- If company package is `STRUCTURE` or `LANDMARK`: Allow all types
- If `type` parameter provided and user doesn't have permission: Return empty array or error

#### POST /api/categories (Create Category)
**Request Body** (new field):
```json
{
  "name": "Office Supplies",
  "description": "...",
  "categoryType": "T"  // NEW - must be provided
}
```

**Validation Logic**:
- If `categoryType = 'I'` and company package is `FOUNDATION`:
  - Return 403 Forbidden with message: "Invoice categories require STRUCTURE package or higher"
- If `categoryType = 'I'` and company has `STRUCTURE` or `LANDMARK`: Allow
- If `categoryType = 'T'`: Always allow (all packages)

#### PUT /api/categories/:id (Update Category)
**Restrictions**:
- Allow updating existing category type
- Same validation as POST (don't allow downgrading STRUCTURE company but creating T categories)
- If changing from T→I on FOUNDATION: Reject with 403

#### GET /api/categories (List - with package validation)
**Backend Logic**:
```typescript
const user = await getCurrentUser();
const companyPackage = user.company.package;

// FOUNDATION package: Only show T categories
if (companyPackage === 'FOUNDATION') {
  where: { categoryType: 'TRANSACTION' }
}

// STRUCTURE/LANDMARK: Show all categories
if (['STRUCTURE', 'LANDMARK'].includes(companyPackage)) {
  // No filter - show all
}
```

### 3.3 Frontend Level

#### Category Master Page ([app/categories/page.tsx](../app/categories/page.tsx))

**Create/Edit Form**:
```typescript
// New field in form
const [categoryType, setCategoryType] = useState<'T' | 'I'>('T');

// Conditional rendering
{
  user?.company?.package !== 'FOUNDATION' && (
    <div>
      <label>Category Type</label>
      <select value={categoryType} onChange={(e) => setCategoryType(e.target.value)}>
        <option value="T">Transaction</option>
        <option value="I">Invoice</option>
      </select>
    </div>
  )
}

// If FOUNDATION package: Hide category type selector entirely
// Only allow T type
```

**Category List Table**:
```typescript
// Show category type column
columns: [
  { header: 'Name', accessor: 'name' },
  { header: 'Type', accessor: 'categoryType', render: (type) => type === 'T' ? 'Transaction' : 'Invoice' },
  { header: 'Description', accessor: 'description' },
]

// Filter dropdown (new)
<select onChange={(e) => setFilterType(e.target.value)}>
  <option value="">All Categories</option>
  <option value="T">Transaction Only</option>
  <option value="I">Invoice Only</option>
</select>

// If FOUNDATION: Hide the filter or only show Transaction categories
```

#### Transactions Screen ([app/transactions/page.tsx](../app/transactions/page.tsx))

**Category Dropdown**:
```typescript
// Automatically filters to type='T' only
// No UI changes needed if backend handles filtering
// Ensure API call includes ?type=T parameter
const categories = await fetch('/api/categories?type=T');
```

#### Bills & Invoices Screen ([app/bills/page.tsx](../app/bills/page.tsx))

**Category Dropdown** (new field):
```typescript
// Show only type='I' categories
const categories = await fetch('/api/categories?type=I');

// If user tries to access this screen without STRUCTURE+ package:
// Redirect to /login (already handled by Navigation gating)
```

---

## 4. Data Migration Strategy

### 4.1 Existing Data
**Question**: What should we do with existing categories?

#### Option A: Default All to Transaction (T)
```sql
-- Safe option: All existing categories become Transaction type
UPDATE "Category" SET "categoryType" = 'TRANSACTION';

-- No data loss, no breaking changes
-- FOUNDATION customers can continue using their categories
```

#### Option B: Smart Assignment (Complex)
```sql
-- Analyze transaction history and assign accordingly
-- If category is used in bills: Mark as INVOICE (I)
-- Otherwise: Mark as TRANSACTION (T)

-- Requires: Research existing PartnerBill usage first
```

**Recommendation**: Option A (Default all to T)
- Safest approach
- No data migration logic needed
- Existing functionality preserved
- Categories can be manually reclassified later

### 4.2 Migration Steps
1. Add `categoryType` column to `Category` table
2. Add `categoryId` column to `PartnerBill` table
3. Set all existing categories to `categoryType = 'TRANSACTION'`
4. Deploy schema changes
5. Update APIs with validation
6. Update UI components
7. Test with FOUNDATION and STRUCTURE companies

---

## 5. Implementation Considerations

### 5.1 Data Integrity Concerns

**Question**: What if a FOUNDATION customer somehow has type 'I' categories?
- **Scenario**: Old data from before package validation
- **Solution**: Add data validation/cleanup script to convert any orphaned I-type categories

**Question**: What if deleting a category breaks an invoice?
```sql
-- If deleting a category that's linked to bills:
-- Option 1: Cascade delete (delete related bills too)
-- Option 2: Soft delete (keep category, mark as inactive)
-- Option 3: Prevent deletion with error message

-- Recommended: Option 3 (Prevent) with warning
"Cannot delete category with existing invoices. Delete associated bills first."
```

### 5.2 Backward Compatibility

**Concern**: Existing code assumes categories are transaction-only
- **Solution**: Add safeguards to ensure FOUNDATION queries always use `categoryType = 'T'`

### 5.3 Performance

**Indexing**:
```sql
-- Add index for filtering performance
CREATE INDEX idx_category_type ON "Category"("categoryType", "companyId");
```

### 5.4 Error Handling

**Error Scenarios**:

| Scenario | User | Attempt | Response |
|----------|------|---------|----------|
| FOUNDATION user | Create type 'I' category | POST /api/categories | 403 Forbidden: "Invoice categories require STRUCTURE package" |
| FOUNDATION user | View invoice categories | GET /api/categories | Empty array or auto-filter to type 'T' |
| STRUCTURE user | Create type 'I' category | POST /api/categories | 201 Created ✅ |
| User downgrades | STRUCTURE → FOUNDATION | (Package change) | Keep existing I categories but hide/disable |

---

## 6. Security & Access Control

### 6.1 API Security
```typescript
// Every endpoint must validate package before allowing I-type categories

async function validateCategoryTypeAccess(
  companyId: number, 
  categoryType: 'T' | 'I'
): Promise<boolean> {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  
  if (categoryType === 'I' && !['STRUCTURE', 'LANDMARK'].includes(company.package)) {
    return false;  // Reject
  }
  return true;
}
```

### 6.2 Frontend Security
- Hide UI elements for unauthorized packages
- Backend must always validate (don't trust client-side checks)

---

## 7. User Experience Flows

### 7.1 FOUNDATION Company User
```
1. Login → Dashboard → Masters → Categories
2. View: Only Transaction (T) categories
3. Edit: Can edit existing T categories only
4. Create: 
   - Form shows simple category creation
   - NO "Category Type" dropdown
   - Automatically saves as type T
5. If tries to access /bills:
   - Redirected to /login (Bills not in nav for FOUNDATION)
```

### 7.2 STRUCTURE Company User
```
1. Login → Dashboard → Masters → Categories
2. View: All categories (T and I)
3. Filter: "Show Transaction Only" / "Show Invoice Only" dropdown
4. Edit: Can change category type from T ↔ I
5. Create: 
   - Form shows "Category Type" dropdown
   - Can select T or I
6. Access /bills:
   - Can view Bills & Invoices section
   - Can select type I categories when creating bills
```

---

## 8. Open Questions (For Your Review)

1. **Existing Categories**: Should we default all to 'T' (Transaction)?

2. **Package Downgrade**: If a STRUCTURE customer downgrades to FOUNDATION:
   - Keep their I-type categories but hide them? OR
   - Delete them? OR
   - Warn and ask?

3. **Bill-Category Link**: Is category required or optional when creating a bill?

4. **Category Deletion**: If a category has invoices linked:
   - Prevent deletion? OR
   - Cascade delete? OR
   - Allow but orphan the invoices?

5. **Default Category Type**: When creating a category without specifying type:
   - Default to 'T'? OR
   - Require explicit selection?

6. **Category in Transaction**: When bill creates a transaction entry:
   - Must it include the bill's category? OR
   - Should it be optional/user-selectable?

---

## 9. Files Affected Summary

| File | Change Type | Complexity |
|------|-------------|-----------|
| `prisma/schema.prisma` | Add fields + enum | Low |
| `prisma/migrations/` | New migration | Auto-generated |
| `app/api/categories/route.ts` | Add validation + filtering | Medium |
| `app/api/bills/route.ts` | Accept categoryId + link transaction | Medium |
| `app/api/transactions/route.ts` | Add type=T filter | Low |
| `app/categories/page.tsx` | Add type selector + filter UI | Medium |
| `app/bills/page.tsx` | Add category field | Low-Medium |
| Data migration script | Default all to T | Low |

---

## 10. Implementation Approach

### Phase 1: Database
- [ ] Add `categoryType` to Category
- [ ] Add `categoryId` to PartnerBill
- [ ] Create migration
- [ ] Default existing categories to T

### Phase 2: Backend APIs
- [ ] Update GET /api/categories with type filtering
- [ ] Update POST /api/categories with type validation
- [ ] Update bill creation to handle categoryId
- [ ] Update transaction creation to include category from bill

### Phase 3: Frontend
- [ ] Update Category Master page
- [ ] Update Transactions page (ensure type=T filter)
- [ ] Update Bills & Invoices page (add category field)
- [ ] Test UI with different packages

### Phase 4: Testing & Validation
- [ ] Test FOUNDATION user workflows
- [ ] Test STRUCTURE user workflows
- [ ] Test data migration
- [ ] Test error scenarios

---

## 11. Rollback Plan

If issues arise:
1. Drop new columns from Category and PartnerBill
2. Revert Prisma schema
3. Remove type filtering from APIs
4. Restore to previous UI

---

**Ready for review and approval before implementation starts.**

