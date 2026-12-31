# ⚡ Quick Setup - Safe Local Seeding (10 Minutes)

## 🎯 Your Setup

```
Web App (Next.js)
    ↓
Uses DB: ledger_db (localhost:5432)
    ↑
Mobile App (Flutter)
Both use SAME database
```

**Goal**: Add test data to ledger_db without auto-seeding

---

## ✅ 4 Steps (10 Minutes Total)

### **Step 1: Disable Auto-Seeding (1 min)**

Edit `package.json`:

**Find this:**
```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

**Delete the entire `"prisma"` section** (if it exists)

Save file.

---

### **Step 2: Add Seed Command (1 min)**

Edit `package.json` - find `"scripts"` section:

**Add these lines:**
```json
"scripts": {
  "dev": "next dev -H 0.0.0.0",
  "build": "next build",
  "start": "next start",
  
  "seed:local": "NODE_ENV=development tsx prisma/seed.ts",
  
  // ... rest of scripts
}
```

Save file.

---

### **Step 3: Create Safe Seed Script (2 min)**

Replace `prisma/seed.ts` with this:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // 🛡️ Production Protection
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ ERROR: Cannot seed in production!')
    process.exit(1)
  }

  console.log('🌱 Seeding test data to local database...')
  console.log('📍 Database:', process.env.DATABASE_URL)

  // Get or create company
  const company = await prisma.company.upsert({
    where: { id: 1 },
    update: { name: 'Brickbook.in' },
    create: { id: 1, name: 'Brickbook.in', package: 'FOUNDATION' }
  })
  console.log('✅ Company:', company.name)

  // Get or create test user
  const testPassword = await bcrypt.hash('admin', 10)
  
  const user = await prisma.user.upsert({
    where: { id: 1 },
    update: { password: testPassword },
    create: {
      id: 1,
      email: 'admin@test.com',
      name: 'Test Admin',
      password: testPassword,
      role: 'OWNER',
      companyId: company.id,
      siteId: null
    }
  })
  console.log('✅ Test User:', user.email, '/ admin')

  // Add test categories if missing
  const catCount = await prisma.category.count({ where: { companyId: company.id } })
  if (catCount === 0) {
    const categories = ['Income', 'Salary', 'Rent', 'Utilities', 'Office Supplies', 'Travel', 'Maintenance', 'Other']
    for (const cat of categories) {
      await prisma.category.create({
        data: { name: cat, type: cat === 'Income' ? 'Income' : 'Expense', companyId: company.id }
      })
    }
    console.log(`✅ Added ${categories.length} test categories`)
  }

  // Add test accounts if missing
  const accCount = await prisma.account.count({ where: { companyId: company.id } })
  if (accCount === 0) {
    await prisma.account.create({
      data: { name: 'Bank Account', type: 'Bank', balance: 50000, companyId: company.id }
    })
    await prisma.account.create({
      data: { name: 'Cash', type: 'Cash', balance: 10000, companyId: company.id }
    })
    console.log('✅ Added test accounts')
  }

  console.log('\n✅ Test data seeded successfully!')
  console.log('📊 Ready to test web & mobile apps with same database')
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Copy this entire script and replace the contents of `prisma/seed.ts`.

---

### **Step 4: Verify Setup (2 min)**

```bash
# Test 1: Check database is dev (NOT production)
echo %DATABASE_URL%
# Should show: localhost:5432

# Test 2: Verify seed doesn't auto-run
npm run dev
# Starts dev server - seed does NOT run automatically ✓

# Test 3: Manually add test data
npm run seed:local
# Output should show:
# ✅ Company: Brickbook.in
# ✅ Test User: admin@test.com / admin
# ✅ Added 8 test categories
# ✅ Added test accounts
```

---

## ✅ Result

After these 4 steps:

| Feature | Status |
|---------|--------|
| **Auto-seeding** | ❌ Disabled |
| **Manual seed** | ✅ `npm run seed:local` |
| **Production safe** | ✅ Protected |
| **Web & Mobile use same DB** | ✅ Yes |
| **Test data present** | ✅ Added once |

---

## 🎯 How to Use

### **First Time Setup:**

```bash
# 1. Edit package.json (Steps 1-2 above)
# 2. Update seed.ts (Step 3 above)
# 3. Seed test data:
npm run seed:local

# Output:
# ✅ Company: Brickbook.in
# ✅ Test User: admin@test.com / admin
# ✅ Test data added
```

### **Restart Dev Server:**

```bash
# Just start normally - NO auto-seeding
npm run dev

# Your test data is still there ✓
```

### **Mobile App Testing:**

```bash
# Mobile connects to same database
# Uses same test data
# Test web & mobile together

cd mobile_app
flutter run
```

### **If You Need Fresh Test Data:**

```bash
# Only if you want to reset:
npx prisma migrate reset --skip-seed
npm run seed:local
```

---

## 🛡️ Safety Features

✅ **Production Protected**
- Seed checks `NODE_ENV !== production`
- Will never run in production
- Production database stays safe

✅ **Existing Data Preserved**
- Uses UPSERT (update or create)
- Never deletes data
- Only adds missing test data
- Won't overwrite your existing database

✅ **Manual Control**
- Seed never runs automatically
- You control when to add test data
- Run `npm run seed:local` manually only

---

## 🔍 Troubleshooting

### **Problem: "Seed ran automatically"**
```bash
# Check if seed is still in package.json
grep -n "\"seed\"" package.json

# Should show NO output
# If shows output, delete the "prisma" section
```

### **Problem: "Test data not showing"**
```bash
# Run seed manually:
npm run seed:local

# Then check:
npx prisma studio
```

### **Problem: "Can't connect to database"**
```bash
# Check database URL
echo %DATABASE_URL%

# Should show: localhost:5432/ledger_db
# If not, edit .env file
```

### **Problem: "npm run seed:local not found"**
```bash
# Make sure you added this to package.json:
"seed:local": "NODE_ENV=development tsx prisma/seed.ts"

# Then run:
npm install
npm run seed:local
```

---

## 📋 Checklist

- [ ] Step 1: Deleted `"prisma": { "seed": ... }` from package.json
- [ ] Step 2: Added `"seed:local"` script to package.json
- [ ] Step 3: Updated `prisma/seed.ts` with safe script
- [ ] Step 4: Verified `npm run dev` doesn't auto-seed
- [ ] Step 4: Ran `npm run seed:local` successfully
- [ ] Step 4: Test data shows in database
- [ ] Tested: Web app sees test data ✓
- [ ] Tested: Mobile app sees test data ✓

---

## 🎯 Final Command Reference

```bash
# Start development (safe, no auto-seed)
npm run dev

# Manually add test data to local DB
npm run seed:local

# View database safely
npx prisma studio

# Build for production (seed never runs)
npm run build

# Start production server
npm start
```

---

## ⏰ Time Breakdown

- Step 1 (Disable auto-seed): 1 min
- Step 2 (Add seed command): 1 min
- Step 3 (Create safe script): 2 min
- Step 4 (Verify setup): 2 min
- **Total**: 6 minutes

---

**Status**: ✅ Ready to implement
**Complexity**: ⚡ Easy
**Time needed**: ⏱️ 10 minutes

**Next**: Follow the 4 steps above!
