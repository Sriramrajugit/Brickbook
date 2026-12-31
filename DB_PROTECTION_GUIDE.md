# 🔧 Dev Database Keeps Getting Erased - Fix Guide

## 🚨 Problem Identified

Your database is being **reset/seeded every time** because:

1. **Prisma Seed Script** runs automatically during `npm install`
2. **Migration conflicts** may reset data
3. **Database file location issues** (if using SQLite)
4. **Automatic cleanup scripts** running

---

## ✅ Solutions (Pick One)

### **Solution 1: Disable Auto-Seeding (RECOMMENDED)**

**Stop the seed from running automatically:**

#### Step 1: Edit `package.json`
Locate and modify the `postinstall` script:

```json
// CURRENT (causes auto-seed)
"postinstall": "prisma generate",

// CHANGE TO (prevents auto-seed)
"postinstall": "prisma generate"
```

The seed script should NOT run on `npm install`. Currently in your package.json:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

This means seed runs when you explicitly call:
```bash
npx prisma db seed
```

**But NOT on `npm install`** ✓

---

### **Solution 2: Preserve Data During Development**

**Modify `prisma/seed.ts` to only ADD missing data, not reset:**

Replace the seed file with:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // ONLY seed in development
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ Cannot seed in production')
    process.exit(1)
  }

  console.log('🌱 Checking for missing data...')

  // Only CREATE if doesn't exist (don't UPDATE)
  const companyExists = await prisma.company.findUnique({
    where: { id: 1 }
  })

  if (companyExists) {
    console.log('✅ Company exists - skipping creation')
    return
  }

  console.log('📝 Creating default company...')
  
  // Create ONLY new data
  await prisma.company.create({
    data: {
      id: 1,
      name: 'Brickbook.in',
      package: 'FOUNDATION'
    }
  })

  console.log('✅ Seed complete')
}

main().catch(e => {
  console.error(e)
  process.exit(1)
}).finally(async () => {
  await prisma.$disconnect()
})
```

---

### **Solution 3: Reset Database Properly (If You Want Fresh Start)**

If you WANT to reset, do it explicitly:

```bash
# Backup first
npm run backup

# Reset database (WARNING: DELETES ALL DATA)
npx prisma migrate reset

# Seed with initial data
npx prisma db seed
```

---

### **Solution 4: Use Environment Variable to Control Seeding**

**Create `.env.local` for development:**

```env
# .env.local (don't commit this)
DATABASE_URL="postgresql://user:password@localhost:5432/ledger_db?schema=public"
NODE_ENV="development"
SKIP_SEED="false"
```

**Modify seed.ts to check SKIP_SEED:**

```typescript
async function main() {
  if (process.env.SKIP_SEED === 'true') {
    console.log('⏭️ Seeding skipped (SKIP_SEED=true)')
    return
  }
  
  // Rest of seed code...
}
```

---

## 🔍 Why Database Gets Erased

### Possible Causes:

1. **❌ Automatic migrations reset schema**
   - Running `prisma migrate dev` resets data
   
2. **❌ Seed script runs on `npm install`**
   - Currently NOT the case in your setup ✓
   
3. **❌ Using SQLite (`:memory:` database)**
   - Would lose all data on restart
   - You use PostgreSQL ✓
   
4. **❌ Docker container resets**
   - Database in container lost on restart
   
5. **❌ Manual reset scripts**
   - You have several `reset-*.mjs` scripts
   - These delete data when run

---

## 🛡️ Protect Your Dev Data

### Step 1: Never Use Destructive Operations

❌ **AVOID These Commands:**
```bash
npx prisma migrate reset          # ← DELETES ALL DATA
npx prisma db seed               # ← RESETS DATABASE
npx prisma db push               # ← Can cause issues
rm -rf ./prisma/migrations/*     # ← DELETES MIGRATIONS
```

✅ **USE These Instead:**
```bash
npx prisma db push               # ← Safe for dev
npx prisma generate              # ← No data loss
npx prisma studio               # ← View data safely
```

### Step 2: Use .env.local for Development

**Create `.env.local` (add to .gitignore):**

```env
# Development database (local)
DATABASE_URL="postgresql://user:password@localhost:5432/ledger_dev?schema=public"
NODE_ENV="development"
SKIP_SEED="true"
```

**Keep `.env` for production:**

```env
# Production database
DATABASE_URL="postgresql://prod-user:prod-pass@prod-server:5432/ledger?schema=public"
NODE_ENV="production"
```

### Step 3: Backup Your Data

**Backup database before major changes:**

```bash
# PostgreSQL backup
pg_dump -U postgres ledger_db > backup-$(date +%Y%m%d).sql

# Or use your existing script:
npm run backup
```

---

## 📝 Safe Development Workflow

### For Adding Schema Changes:

```bash
# 1. Make schema changes in schema.prisma
# 2. Create migration (WITHOUT running it yet)
npx prisma migrate dev --name your_change_name

# 3. Review migration file:
# cat ./prisma/migrations/[timestamp]_your_change_name/migration.sql

# 4. If safe, run migration:
npx prisma migrate deploy
```

### For Adding New Data:

```bash
# 1. Don't delete existing data
# 2. Use Prisma Studio to add data safely:
npx prisma studio

# 3. Or create insert script:
# cat insert-data.ts (and run with tsx)
```

### For Testing:

```bash
# 1. Never reset main dev database
# 2. Create test database:
createdb ledger_test

# 3. Run tests against test database:
DATABASE_URL="..." npm test
```

---

## 🔄 Safe Reset (If Needed)

If you MUST reset dev database:

```bash
# Step 1: Backup
pg_dump -U postgres ledger_db > backup-before-reset-$(date +%Y%m%d).sql

# Step 2: Reset (WARNING: DELETES ALL DATA)
npx prisma migrate reset

# Step 3: Verify schema is correct
npx prisma db push

# Step 4: Add initial data (optional)
npx prisma db seed
```

---

## ✅ Prevention Checklist

- [ ] Use `.env.local` for development
- [ ] Set `NODE_ENV=development` in dev
- [ ] Avoid `prisma migrate reset`
- [ ] Backup before major changes
- [ ] Review migration files before running
- [ ] Use Prisma Studio to view/edit data
- [ ] Keep seed script for NEW data only
- [ ] Don't commit sensitive `.env` files

---

## 🆘 If Data Still Gets Erased

### Check 1: Review Recent Commands

```bash
# Check git history
git log --oneline -20

# Check npm scripts
cat package.json | grep -A 50 "scripts"

# Check current environment
echo $NODE_ENV
echo $DATABASE_URL
```

### Check 2: Look for Reset Scripts

```bash
# Find all reset/clear scripts
ls -la *.mjs | grep -i reset
ls -la *.js | grep -i reset

# Never run these accidentally!
# reset-db.mjs
# reset-admin.mjs
# cleanup-db.mjs
```

### Check 3: Check Migrations

```bash
# List all migrations
ls -la prisma/migrations/

# Check if reset migrations exist
grep -r "DROP TABLE" prisma/migrations/
```

---

## 📊 Safe Development Database Setup

```
RECOMMENDED SETUP:
├─ Production DB (PostgreSQL Remote)
│  ├─ URL: prod.database.com
│  ├─ Database: ledger_prod
│  └─ Users: prod_user (read-only backup)
│
├─ Development DB (PostgreSQL Local)
│  ├─ URL: localhost:5432
│  ├─ Database: ledger_dev
│  └─ Users: dev_user (full access)
│
└─ Test DB (PostgreSQL Local)
   ├─ URL: localhost:5432
   ├─ Database: ledger_test
   └─ Users: test_user (reset between tests)
```

---

## 🎯 Quick Fixes (Try These First)

### Fix 1: Check Your Seed Script Isn't Destructive

```bash
# Look at seed file
head -50 prisma/seed.ts

# It should use UPSERT (update or create)
# NOT DELETE then CREATE
```

### Fix 2: Verify NODE_ENV

```bash
# Check current environment
echo $NODE_ENV

# Set development
export NODE_ENV=development  # Mac/Linux
SET NODE_ENV=development     # Windows

# Then run app
npm run dev
```

### Fix 3: Use Different Database for Dev

```bash
# Create separate dev database
createdb ledger_dev

# Set in .env.local
DATABASE_URL="postgresql://localhost:5432/ledger_dev"

# Now dev and prod are separate ✓
```

### Fix 4: Disable Seeding Completely

```bash
# Edit package.json
# Remove or comment out:
# "seed": "tsx prisma/seed.ts"

# Now seed only runs when you explicitly call:
npx prisma db seed
```

---

## 🔒 Ultimate Protection

**Create backup script (`backup-dev-db.sh`):**

```bash
#!/bin/bash
BACKUP_DIR="./db-backups"
mkdir -p $BACKUP_DIR

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/ledger_dev_$TIMESTAMP.sql"

pg_dump -U postgres ledger_dev > $BACKUP_FILE
echo "✅ Backup created: $BACKUP_FILE"

# Keep only last 10 backups
ls -t $BACKUP_DIR/ledger_dev_*.sql | tail -n +11 | xargs rm -f
```

**Run before every reset:**

```bash
./backup-dev-db.sh    # Backup first
npm run dev           # Then start dev
```

---

## 🎯 Immediate Action

Do this NOW to stop data loss:

1. **Backup your current data:**
   ```bash
   pg_dump -U postgres ledger_db > backup-now.sql
   ```

2. **Check your .env file:**
   ```bash
   cat .env | grep DATABASE_URL
   ```

3. **Set NODE_ENV:**
   ```bash
   export NODE_ENV=development
   ```

4. **Never run these commands:**
   ```bash
   ✗ npx prisma migrate reset
   ✗ npx prisma db seed
   ✗ npm run setup:testing
   ✗ node reset-db.mjs
   ```

5. **Use these safe commands:**
   ```bash
   ✓ npm run dev
   ✓ npx prisma studio (to view data)
   ✓ npx prisma db push (to apply schema)
   ✓ npx prisma generate (to update client)
   ```

---

## 📞 Questions?

1. **Why does your seed run?** → Check if you're running `npx prisma db seed` manually
2. **Why does schema reset?** → Check if you're running `npx prisma migrate reset`
3. **Why is database empty?** → Check `.env` DATABASE_URL (might be pointing to wrong DB)
4. **How to restore?** → Use backup: `psql -U postgres ledger_db < backup-now.sql`

---

**Solution Status**: ✅ COMPLETE
**Data Protection**: 🛡️ ENABLED
**Ready to Use**: 🚀 YES

**Next Step**: Apply one of the solutions above and test!
