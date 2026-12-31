#!/usr/bin/env node
/**
 * Database Seed Script
 * Populates the database with test data for all key tables
 * 
 * Usage:
 *   npx ts-node seed-complete.ts
 *   or
 *   node --loader ts-node/esm seed-complete.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function main() {
  try {
    log('\n╔════════════════════════════════════════╗', 'cyan');
    log('║   Database Seeding Started...        ║', 'cyan');
    log('╚════════════════════════════════════════╝\n', 'cyan');

    // ==================== STEP 1: CREATE COMPANY ====================
    log('📦 Step 1: Creating Company...', 'yellow');
    
    const company = await prisma.company.upsert({
      where: { name: 'Demo Company' },
      update: { package: 'FOUNDATION' },
      create: {
        name: 'Demo Company',
        package: 'FOUNDATION',
        isDemoAccount: false,
        auditRetentionDays: 365,
      },
    });
    
    log(`✅ Company created: ${company.name} (ID: ${company.id})`, 'green');

    // ==================== STEP 2: CREATE SITES ====================
    log('\n📍 Step 2: Creating Sites...', 'yellow');
    
    const sites = await Promise.all([
      prisma.site.upsert({
        where: { name_companyId: { name: 'Main Office', companyId: company.id } },
        update: {},
        create: {
          name: 'Main Office',
          location: 'Head Office, Mumbai',
          companyId: company.id,
        },
      }),
      prisma.site.upsert({
        where: { name_companyId: { name: 'Branch Office', companyId: company.id } },
        update: {},
        create: {
          name: 'Branch Office',
          location: 'Satellite Office, Pune',
          companyId: company.id,
        },
      }),
    ]);
    
    log(`✅ Created ${sites.length} sites`, 'green');

    // ==================== STEP 3: CREATE USERS ====================
    log('\n👤 Step 3: Creating Users...', 'yellow');
    
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const users = await Promise.all([
      prisma.user.upsert({
        where: { email: 'admin@democompany.com' },
        update: {},
        create: {
          email: 'admin@democompany.com',
          name: 'Admin User',
          password: hashedPassword,
          role: 'OWNER',
          companyId: company.id,
          status: 'Active',
        },
      }),
      prisma.user.upsert({
        where: { email: 'manager@democompany.com' },
        update: {},
        create: {
          email: 'manager@democompany.com',
          name: 'Site Manager',
          password: hashedPassword,
          role: 'SITE_MANAGER',
          companyId: company.id,
          siteId: sites[0].id,
          status: 'Active',
        },
      }),
      prisma.user.upsert({
        where: { email: 'guest@democompany.com' },
        update: {},
        create: {
          email: 'guest@democompany.com',
          name: 'Guest User',
          password: hashedPassword,
          role: 'GUEST',
          companyId: company.id,
          siteId: sites[0].id,
          status: 'Active',
        },
      }),
    ]);
    
    log(`✅ Created ${users.length} users`, 'green');
    log(`   📧 Admin: admin@democompany.com`, 'cyan');
    log(`   📧 Manager: manager@democompany.com`, 'cyan');
    log(`   📧 Guest: guest@democompany.com`, 'cyan');

    // ==================== STEP 4: CREATE ACCOUNTS ====================
    log('\n💰 Step 4: Creating Accounts...', 'yellow');
    
    const accounts = await Promise.all([
      prisma.account.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'Cash Account',
          type: 'General',
          budget: 150000,
          companyId: company.id,
          siteId: sites[0].id,
          address: 'Main Office',
          city: 'Mumbai',
          state: 'Maharashtra',
          projectStatus: 'Active',
        },
      }),
      prisma.account.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'HDFC Bank Account',
          type: 'Bank',
          budget: 500000,
          companyId: company.id,
          siteId: sites[0].id,
          address: 'HDFC Branch, Dadar',
          city: 'Mumbai',
          state: 'Maharashtra',
          projectStatus: 'Active',
        },
      }),
      prisma.account.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'Petty Cash',
          type: 'Petty Cash',
          budget: 25000,
          companyId: company.id,
          siteId: sites[0].id,
          address: 'Office Cabinet',
          city: 'Mumbai',
          state: 'Maharashtra',
          projectStatus: 'Active',
        },
      }),
    ]);
    
    log(`✅ Created ${accounts.length} accounts`, 'green');

    // ==================== STEP 5: CREATE CATEGORIES ====================
    log('\n🏷️  Step 5: Creating Categories...', 'yellow');
    
    const categoryData = [
      { name: 'Sales Income', description: 'Revenue from sales' },
      { name: 'Service Income', description: 'Revenue from services' },
      { name: 'Salary', description: 'Employee salary expenses' },
      { name: 'Rent', description: 'Rent and lease payments' },
      { name: 'Utilities', description: 'Electricity, water, gas, internet' },
      { name: 'Transport', description: 'Transportation and fuel costs' },
      { name: 'Supplies', description: 'Office and stationery supplies' },
      { name: 'Repairs', description: 'Equipment and facility repairs' },
      { name: 'Material', description: 'Raw material purchases' },
      { name: 'Other', description: 'Miscellaneous expenses' },
    ];
    
    const categories = await Promise.all(
      categoryData.map((cat) =>
        prisma.category.upsert({
          where: { name_companyId: { name: cat.name, companyId: company.id } },
          update: {},
          create: {
            name: cat.name,
            description: cat.description,
            companyId: company.id,
          },
        })
      )
    );
    
    log(`✅ Created ${categories.length} categories`, 'green');

    // ==================== STEP 6: CREATE EMPLOYEES ====================
    log('\n👨‍💼 Step 6: Creating Employees...', 'yellow');
    
    const employees = await Promise.all([
      prisma.employee.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'Rajesh Kumar',
          email: 'rajesh@demo.com',
          phone: '9876543210',
          etype: 'Full-time',
          salary: 50000,
          partnerType: 'Employee',
          companyId: company.id,
          address: 'Mumbai',
          status: 'Active',
        },
      }),
      prisma.employee.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'Priya Singh',
          email: 'priya@demo.com',
          phone: '9876543211',
          etype: 'Full-time',
          salary: 45000,
          partnerType: 'Employee',
          companyId: company.id,
          address: 'Mumbai',
          status: 'Active',
        },
      }),
      prisma.employee.upsert({
        where: { id: 3 },
        update: {},
        create: {
          name: 'BuildTech Contractor',
          email: 'contractor@demo.com',
          phone: '9876543220',
          etype: 'Contractor',
          partnerType: 'Contractor',
          companyId: company.id,
          address: 'Bangalore',
          status: 'Active',
        },
      }),
    ]);
    
    log(`✅ Created ${employees.length} employees`, 'green');

    // ==================== STEP 7: CREATE TRANSACTIONS ====================
    log('\n💳 Step 7: Creating Transactions...', 'yellow');
    
    const transactions = await Promise.all([
      prisma.transaction.upsert({
        where: { id: 1 },
        update: {},
        create: {
          amount: 50000,
          description: 'Sales payment from Client A',
          category: 'Sales Income',
          type: 'Cash-In',
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          accountId: accounts[1].id,
          companyId: company.id,
          siteId: sites[0].id,
          createdBy: users[0].id,
          categoryId: categories[0].id,
          paymentMode: 'Bank Transfer',
        },
      }),
      prisma.transaction.upsert({
        where: { id: 2 },
        update: {},
        create: {
          amount: 50000,
          description: 'Salary - Rajesh Kumar',
          category: 'Salary',
          type: 'Cash-Out',
          date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
          accountId: accounts[0].id,
          companyId: company.id,
          siteId: sites[0].id,
          createdBy: users[0].id,
          categoryId: categories[2].id,
          paymentMode: 'G-Pay',
        },
      }),
      prisma.transaction.upsert({
        where: { id: 3 },
        update: {},
        create: {
          amount: 25000,
          description: 'Office rent - Main Location',
          category: 'Rent',
          type: 'Cash-Out',
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          accountId: accounts[0].id,
          companyId: company.id,
          siteId: sites[0].id,
          createdBy: users[0].id,
          categoryId: categories[3].id,
          paymentMode: 'Bank Transfer',
        },
      }),
    ]);
    
    log(`✅ Created ${transactions.length} transactions`, 'green');

    // ==================== STEP 8: CREATE SUPPLIERS ====================
    log('\n🏭 Step 8: Creating Suppliers...', 'yellow');
    
    const suppliers = await Promise.all([
      prisma.supplier.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'BuildTech Suppliers',
          email: 'procurement@buildtech.com',
          phone: '9876543301',
          address: 'Mumbai, Maharashtra',
          companyId: company.id,
        },
      }),
      prisma.supplier.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'Electro Supplies',
          email: 'sales@electrosupplies.com',
          phone: '9876543302',
          address: 'Bangalore, Karnataka',
          companyId: company.id,
        },
      }),
    ]);
    
    log(`✅ Created ${suppliers.length} suppliers`, 'green');

    // ==================== STEP 9: CREATE ITEMS ====================
    log('\n📦 Step 9: Creating Items...', 'yellow');
    
    const items = await Promise.all([
      prisma.item.upsert({
        where: { id: 1 },
        update: {},
        create: {
          name: 'Cement Bags',
          description: 'Portland cement 50kg bags',
          category: 'Building Materials',
          unit: 'Bag',
          openingStock: 100,
          currentStock: 85,
          reorderLevel: 20,
          defaultRate: 450,
          companyId: company.id,
        },
      }),
      prisma.item.upsert({
        where: { id: 2 },
        update: {},
        create: {
          name: 'Steel Rods',
          description: 'Mild steel rods for construction',
          category: 'Steel',
          unit: 'Ton',
          openingStock: 10,
          currentStock: 7,
          reorderLevel: 2,
          defaultRate: 50000,
          companyId: company.id,
        },
      }),
    ]);
    
    log(`✅ Created ${items.length} items`, 'green');

    // ==================== SUMMARY ====================
    log('\n╔════════════════════════════════════════╗', 'cyan');
    log('║   Database Seeding Completed! ✅     ║', 'cyan');
    log('╚════════════════════════════════════════╝\n', 'cyan');
    
    log('📊 Summary:', 'cyan');
    log(`   Company: ${company.name} (ID: ${company.id})`, 'cyan');
    log(`   Sites: ${sites.length}`, 'cyan');
    log(`   Users: ${users.length}`, 'cyan');
    log(`   Accounts: ${accounts.length}`, 'cyan');
    log(`   Categories: ${categories.length}`, 'cyan');
    log(`   Employees: ${employees.length}`, 'cyan');
    log(`   Transactions: ${transactions.length}`, 'cyan');
    log(`   Suppliers: ${suppliers.length}`, 'cyan');
    log(`   Items: ${items.length}`, 'cyan');
    
    log('\n🔑 Test Credentials:', 'green');
    log('   Email: admin@democompany.com', 'green');
    log('   Password: password123', 'green');
    
    log('\n✨ You can now log in to the application!', 'green');

  } catch (error) {
    log('\n❌ Error during seeding:', 'red');
    log(`${error instanceof Error ? error.message : String(error)}`, 'red');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
