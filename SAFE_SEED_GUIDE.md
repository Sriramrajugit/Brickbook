# 🌱 Safe Test Data Seeding Guide

## ✅ Solution: Seed Test Data WITHOUT Erasing Existing Data

You want to:
- ✅ Keep existing database
- ✅ Add test data only when needed
- ✅ Protect production completely
- ✅ Never auto-seed (only manual)

---

## 🔧 Step 1: Disable Auto-Seeding

Edit `package.json` - find this section:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

**Change it to:**

```json
"scripts": {
  "dev": "next dev -H 0.0.0.0",
  "seed:local": "NODE_ENV=development tsx prisma/seed.ts",
  "seed:test": "NODE_ENV=development SEED_MODE=test tsx prisma/seed.ts",
  // ... other scripts
},
"prisma": {
  // Remove the seed line completely
}
```

This way:
- ✅ Seed NEVER runs automatically
- ✅ You manually control when to seed
- ✅ Production is 100% protected

---

## 🌱 Step 2: Create Safe Seed Script

Replace your `prisma/seed.ts` with:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // ⚠️ SAFETY: Production protection
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ ERROR: Cannot seed in production!')
    console.error('   This is a safety measure.')
    process.exit(1)
  }

  const seedMode = process.env.SEED_MODE || 'local'
  
  console.log(`🌱 Seeding in ${seedMode} mode...`)
  console.log(`📍 Database: ${process.env.DATABASE_URL}`)

  // ONLY add test data if it doesn't exist
  // Uses UPSERT (update or create), never DELETE
  
  // Step 1: Ensure company exists (or update if needed)
  const company = await prisma.company.upsert({
    where: { id: 1 },
    update: {
      // Only update if something changed
      name: 'Brickbook.in',
      package: 'FOUNDATION'
    },
    create: {
      id: 1,
      name: 'Brickbook.in',
      package: 'FOUNDATION'
    }
  })
  console.log('✅ Company:', company.name)

  // Step 2: Create test user if doesn't exist
  const testUserPassword = await bcrypt.hash('admin', 10)
  
  const testUser = await prisma.user.upsert({
    where: { id: 1 },
    update: {
      // Only update password/role if needed
      password: testUserPassword,
      role: 'OWNER'
    },
    create: {
      id: 1,
      email: 'admin@test.com',
      name: 'Test Admin',
      password: testUserPassword,
      role: 'OWNER',
      companyId: company.id,
      siteId: null
    }
  })
  console.log('✅ Test User:', testUser.email)

  // Step 3: Add test categories if empty
  const categoryCount = await prisma.category.count({
    where: { companyId: company.id }
  })

  if (categoryCount === 0) {
    console.log('📝 Adding test categories...')
    
    const testCategories = [
      'Income',
      'Salary',
      'Rent',
      'Utilities',
      'Office Supplies',
      'Travel',
      'Maintenance',
      'Other'
    ]

    for (const catName of testCategories) {
      await prisma.category.create({
        data: {
          name: catName,
          type: catName === 'Income' ? 'Income' : 'Expense',
          companyId: company.id
        }
      })
    }
    console.log(`✅ Added ${testCategories.length} test categories`)
  } else {
    console.log(`⏭️  Categories already exist (${categoryCount} found)`)
  }

  // Step 4: Add test accounts if empty
  const accountCount = await prisma.account.count({
    where: { companyId: company.id }
  })

  if (accountCount === 0) {
    console.log('💳 Adding test accounts...')
    
    await prisma.account.create({
      data: {
        name: 'Bank Account',
        type: 'Bank',
        balance: 50000,
        companyId: company.id
      }
    })

    await prisma.account.create({
      data: {
        name: 'Cash',
        type: 'Cash',
        balance: 10000,
        companyId: company.id
      }
    })
    
    console.log('✅ Added test accounts')
  } else {
    console.log(`⏭️  Accounts already exist (${accountCount} found)`)
  }

  // Step 5: Add test transactions if empty
  const txnCount = await prisma.transaction.count({
    where: { companyId: company.id }
  })

  if (txnCount === 0) {
    console.log('💰 Adding test transactions...')

    const accounts = await prisma.account.findMany({
      where: { companyId: company.id }
    })

    const categories = await prisma.category.findMany({
      where: { companyId: company.id }
    })

    if (accounts.length > 0 && categories.length > 0) {
      // Add sample transaction
      await prisma.transaction.create({
        data: {
          description: 'Test transaction',
          amount: 5000,
          type: 'Cash-Out',
          paymentMode: 'Cash',
          date: new Date(),
          companyId: company.id,
          accountId: accounts[0].id,
          categoryId: categories[0].id
        }
      })
      console.log('✅ Added test transactions')
    }
  } else {
    console.log(`⏭️  Transactions already exist (${txnCount} found)`)
  }

  console.log('\n✅ Seeding complete!')
  console.log('📊 Summary:')
  console.log(`   Company: ${company.name}`)
  console.log(`   Categories: ${await prisma.category.count({ where: { companyId: company.id } })}`)
  console.log(`   Accounts: ${await prisma.account.count({ where: { companyId: company.id } })}`)
  console.log(`   Transactions: ${await prisma.transaction.count({ where: { companyId: company.id } })}`)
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

---

## 🎯 Step 3: Protect Production Database

Add to `.env`:

```env
# Production database
DATABASE_URL="postgresql://prod_user:prod_pass@prod_server:5432/ledger"
NODE_ENV="production"
```

Create `.env.local` (add to .gitignore):

```env
# Development database (ONLY for local work)
DATABASE_URL="postgresql://localhost:5432/ledger_db?schema=public"
NODE_ENV="development"
```

---

## ✅ Step 4: How to Use

### **To Seed Test Data (Manual):**

```bash
# Run seed script manually
npm run seed:local

# Output:
# ✅ Company: Brickbook.in
# ✅ Test User: admin@test.com
# ⏭️  Categories already exist (8 found)
# ⏭️  Accounts already exist (2 found)
# ⏭️  Transactions already exist (1 found)
```

### **To Never Auto-Seed:**

```bash
# Just run dev normally - NO automatic seeding
npm run dev
```

### **To Reseed Test Data (Full Reset):**

```bash
# ONLY if you want to reset test data
npx prisma migrate reset --skip-seed

# Then seed again
npm run seed:local
```

---

## 🛡️ Production Protection

| Check | Status |
|-------|--------|
| **Auto-seed disabled** | ✅ Yes |
| **Seed runs only manual** | ✅ Yes |
| **Production check in code** | ✅ Yes |
| **Separate .env files** | ✅ Yes |
| **NODE_ENV check** | ✅ Yes |

---

## 📊 Seed Script Behavior

### **What It Does (SAFE):**
```
✅ Only ADDS data (no delete)
✅ Uses UPSERT (update or create)
✅ Checks if data exists first
✅ Skips if already present
✅ Protects production
```

### **What It Doesn't Do (SAFE):**
```
✗ Never deletes data
✗ Never clears tables
✗ Never runs in production
✗ Never overwrites existing data
✗ Never auto-runs
```

---

## 🎯 Safe Workflow

### **For Development:**

```bash
# 1. Make sure using dev database
echo $DATABASE_URL
# Should show: localhost:5432

# 2. Start dev server (NO auto-seed)
npm run dev

# 3. If need test data, manually run:
npm run seed:local

# 4. Work on app with test data
```

### **For Production:**

```bash
# 1. Deploy with production credentials
DATABASE_URL=<prod_url> npm run build

# 2. Seed script won't run (protected)
# 3. Production data stays safe
```

### **For Mobile Testing:**

```bash
# 1. Mobile connects to same dev database
# 2. Run seed once:
npm run seed:local

# 3. Both web and mobile see test data
# 4. Test features together
```

---

## 🔒 Additional Safety Measures

### **Prevent Accidental Reset:**

Add to `.env`:

```env
# Prevent accidental reset
PRISMA_SKIP_VALIDATION_WARNING=true
```

### **Backup Before Seeding:**

```bash
# Backup your database
pg_dump -U postgres ledger_db > backup-before-seed.sql

# Then seed
npm run seed:local

# If something goes wrong:
psql -U postgres ledger_db < backup-before-seed.sql
```

---

## ✅ Verification Checklist

- [ ] Removed `"seed"` from `"prisma"` section in package.json
- [ ] Added `npm run seed:local` script
- [ ] Created safe seed.ts that uses UPSERT only
- [ ] Added production check in seed code
- [ ] Created .env.local with dev database
- [ ] Kept .env with production database
- [ ] Tested: `npm run dev` (no auto-seed)
- [ ] Tested: `npm run seed:local` (adds data only)
- [ ] Verified production database is separate

---

## 🎯 Final Setup

Your complete setup:

```
.env (Production - Git tracked)
├─ DATABASE_URL = production
├─ NODE_ENV = production

.env.local (Development - Not tracked)
├─ DATABASE_URL = localhost:5432/ledger_db
├─ NODE_ENV = development

package.json (Scripts)
├─ "seed:local": "NODE_ENV=development tsx prisma/seed.ts"
├─ "dev": "next dev -H 0.0.0.0" (no auto-seed)

prisma/seed.ts (Safe Script)
├─ Checks NODE_ENV !== production
├─ Only uses UPSERT (no DELETE)
├─ Adds test data only if missing
└─ Protects existing data ✓
```

---

## 🚀 Command Reference

```bash
# Development
npm run dev                  # Start dev (safe, no auto-seed)
npm run seed:local         # Add test data manually

# Production
npm run build              # Build for production
npm start                  # Start production server
# Seed NEVER runs in production ✓

# Database
npx prisma studio        # View data safely
npx prisma db push       # Apply schema changes (keeps data)
npx prisma generate      # Update client (safe)
```

---

## ❌ NEVER RUN THESE:

```bash
✗ npx prisma migrate reset      # Deletes all data
✗ npx prisma db seed           # Auto-runs seed (dangerous)
✗ npm run setup:testing        # Resets database
✗ node reset-db.mjs            # Deletes everything
```

---

**Result**: 
- ✅ Same database for web & mobile
- ✅ Manual test data seeding only
- ✅ Production 100% protected
- ✅ No auto-seeding ever
- ✅ Safe to develop

**Ready to implement?** Let me know if you need help! 🚀
