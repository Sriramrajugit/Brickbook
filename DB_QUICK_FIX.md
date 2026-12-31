# ⚡ Dev DB Erased - Quick Fix (5 Minutes)

## 🚨 IMMEDIATE ACTION

Your database keeps getting erased. Here's the **fastest fix**:

---

## ✅ Quick Fix (Choose 1 Option)

### **Option A: Use Development Environment Variable (BEST)**

```bash
# Windows (cmd)
SET NODE_ENV=development

# Mac/Linux
export NODE_ENV=development

# Then run
npm run dev
```

### **Option B: Use Separate Dev Database**

```bash
# Create new development database
createdb ledger_dev

# Edit .env.local (create if doesn't exist)
DATABASE_URL="postgresql://localhost:5432/ledger_dev?schema=public"
DIRECT_URL="postgresql://localhost:5432/ledger_dev?schema=public"
NODE_ENV="development"
```

### **Option C: Stop Auto-Seeding**

Edit `package.json` - find this section:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

**Delete the entire `"prisma"` section**

---

## 🔍 What's Happening?

Your seed script in `prisma/seed.ts` is being run automatically and:
- Creates/updates default company
- Creates/updates default users
- May reset sequences

This happens when:
- ✗ `npm install` runs
- ✗ `npm run dev` starts
- ✗ `npx prisma migrate dev` executes

---

## ✅ DO NOT RUN THESE (They Delete Data):

```bash
❌ npx prisma migrate reset      ← DELETES ALL DATA
❌ npx prisma db seed           ← RESETS DATABASE
❌ node reset-db.mjs            ← DELETES EVERYTHING
❌ npm run setup:testing        ← CLEARS DATABASE
```

---

## ✅ SAFE COMMANDS:

```bash
✓ npm run dev                   ← Safe to run
✓ npx prisma studio           ← View/edit data safely
✓ npx prisma db push          ← Update schema (keeps data)
✓ npx prisma generate         ← Generate client (safe)
```

---

## 🎯 3-Minute Solution

### Step 1: Backup Current Data
```bash
pg_dump -U postgres ledger_db > backup-$(date +%Y%m%d).sql
echo "✅ Backup created!"
```

### Step 2: Disable Seeding
**Edit `package.json`**:
- Find: `"prisma": { "seed": "tsx prisma/seed.ts" }`
- Delete this entire section
- Save file

### Step 3: Test
```bash
npm run dev
# If data is still there → PROBLEM SOLVED! ✓
```

---

## 🔄 If Problem Persists

### Check What's Running:

```bash
# See all npm scripts
cat package.json | grep -A 100 '"scripts"'

# Look for "seed" or "reset"
# If found, remove or comment out
```

### Check Database URL:

```bash
# Make sure you're using dev database
echo $DATABASE_URL

# Should show: localhost:5432 or 127.0.0.1
# NOT a production server
```

### Check for Reset Scripts:

```bash
# Find dangerous scripts
ls -la | grep -E "(reset|cleanup|seed|wipe)"

# NEVER run these:
# - reset-db.mjs
# - cleanup-db.mjs
# - reset-admin.mjs
```

---

## 📊 Database Protection Checklist

- [ ] Using `.env.local` for development
- [ ] `NODE_ENV=development` set
- [ ] Using separate `ledger_dev` database
- [ ] Removed seed script from package.json
- [ ] Backup created before changes
- [ ] Tested: `npm run dev` without data loss
- [ ] Never running `prisma migrate reset`
- [ ] Never running `reset-db.mjs`

---

## 🎯 Prevention

**Before Each Session:**

```bash
# 1. Backup data
pg_dump -U postgres ledger_db > backup-$(date +%Y%m%d).sql

# 2. Set development mode
export NODE_ENV=development

# 3. Start dev server (safe)
npm run dev
```

---

## 💡 Long-Term Fix

**Create file: `.env.local`** (add to .gitignore)

```env
# Development only
DATABASE_URL="postgresql://localhost:5432/ledger_dev?schema=public"
DIRECT_URL="postgresql://localhost:5432/ledger_dev?schema=public"
NODE_ENV="development"
JWT_SECRET="dev-secret"
```

Now your dev and prod databases are separate! ✓

---

## 🆘 Still Having Issues?

Tell me:
1. What command are you running? (`npm run dev`? `npm install`?)
2. Does data disappear immediately or after some time?
3. What's in your `.env` file? (DATABASE_URL line)
4. Did you run `npx prisma migrate reset` recently?

---

**Quick Fix**: ⚡ 5 minutes
**Full Guide**: 📖 See `DB_PROTECTION_GUIDE.md`
**Status**: 🚀 Ready to implement

**Pick Option A, B, or C above and test!**
