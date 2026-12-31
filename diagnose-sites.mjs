#!/usr/bin/env node
/**
 * Diagnostic script to verify Site Manager access control setup
 * Usage: node diagnose-sites.mjs
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function diagnose() {
  console.log('🔍 Diagnosing Site Manager Access Control Setup...\n');

  try {
    // 1. Check Companies
    const companies = await prisma.company.findMany({
      select: { id: true, name: true },
    });
    console.log('✅ Companies:');
    console.log(`   Found: ${companies.length}`);
    companies.forEach(c => console.log(`   - ${c.name} (ID: ${c.id})`));

    // 2. Check Sites
    const sites = await prisma.site.findMany({
      select: { 
        id: true, 
        name: true, 
        location: true,
        companyId: true,
        _count: { select: { users: true } }
      },
    });
    console.log('\n✅ Sites:');
    console.log(`   Found: ${sites.length}`);
    if (sites.length === 0) {
      console.log('   ⚠️  WARNING: No sites found! Run: npm run seed');
    } else {
      sites.forEach(s => {
        console.log(`   - ${s.name} (ID: ${s.id}, Company: ${s.companyId}, Users: ${s._count.users})`);
        if (!s.name) {
          console.log(`     ⚠️  WARNING: Site name is NULL!`);
        }
      });
    }

    // 3. Check Users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyId: true,
        siteId: true,
        site: { select: { name: true } }
      },
      take: 20
    });
    console.log('\n✅ Users (sample):');
    console.log(`   Found: ${users.length} (showing up to 20)`);
    users.forEach(u => {
      const site = u.siteId ? `Site: ${u.site?.name || 'UNKNOWN'}` : 'No Site';
      console.log(`   - ${u.email} (${u.role}, ${site})`);
    });

    // 4. Check for SITE_MANAGER users
    const siteManagers = await prisma.user.findMany({
      where: { role: 'SITE_MANAGER' },
      select: { 
        id: true, 
        email: true, 
        siteId: true,
        site: { select: { name: true } }
      }
    });
    console.log('\n✅ Site Managers:');
    console.log(`   Found: ${siteManagers.length}`);
    if (siteManagers.length === 0) {
      console.log('   ℹ️  No site managers created yet.');
    } else {
      siteManagers.forEach(m => {
        const site = m.siteId ? m.site?.name : 'NOT ASSIGNED';
        console.log(`   - ${m.email} → ${site} (ID: ${m.siteId})`);
      });
    }

    // 5. Test API Response Format
    console.log('\n✅ API Response Format Check:');
    if (sites.length > 0) {
      const sampleSite = sites[0];
      const apiResponse = {
        id: sampleSite.id,
        name: sampleSite.name,
        location: sampleSite.location
      };
      console.log('   Sample API response:');
      console.log('   ' + JSON.stringify(apiResponse, null, 2).split('\n').join('\n   '));
    }

    console.log('\n✅ Diagnostic Complete!');
    console.log('\n📋 Summary:');
    
    const issues = [];
    if (companies.length === 0) issues.push('❌ No companies found');
    if (sites.length === 0) issues.push('❌ No sites found - run: npm run seed');
    if (sites.some(s => !s.name)) issues.push('❌ Some sites have NULL names');
    if (users.length === 0) issues.push('❌ No users found');

    if (issues.length === 0) {
      console.log('✅ All checks passed! Setup looks good.');
    } else {
      console.log('Issues found:');
      issues.forEach(i => console.log(`   ${i}`));
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n⚠️  Could not connect to database.');
      console.log('Make sure PostgreSQL is running and DATABASE_URL is set correctly.');
      console.log('Check .env file: DATABASE_URL=' + (process.env.DATABASE_URL || 'NOT SET'));
    }
  } finally {
    await prisma.$disconnect();
  }
}

diagnose();
