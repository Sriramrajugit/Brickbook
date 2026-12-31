#!/usr/bin/env node

/**
 * Setup Script: Create My Work Module Directory Structure
 * Run with: node setup-mywork.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appDir = path.join(__dirname, 'app');
const myworkDir = path.join(appDir, 'my-work');

const dirs = [
  myworkDir,
  path.join(myworkDir, 'dashboard'),
  path.join(myworkDir, 'create'),
  path.join(myworkDir, 'tasks'),
  path.join(myworkDir, 'reminders'),
];

console.log('🔨 Creating My Work module directory structure...\n');

dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created: ${path.relative(appDir, dir)}`);
  } else {
    console.log(`⚠️  Already exists: ${path.relative(appDir, dir)}`);
  }
});

console.log('\n✅ Directory structure created!\n');
console.log('📋 Next steps:');
console.log('1. Copy MYWORK_MAIN_PAGE_READY.tsx → app/my-work/page.tsx');
console.log('2. Copy MYWORK_DASHBOARD_PAGE_READY.tsx → app/my-work/dashboard/page.tsx');
console.log('3. Copy MYWORK_CREATE_PAGE_READY.tsx → app/my-work/create/page.tsx');
console.log('4. Copy MYWORK_TASKS_PAGE_READY.tsx → app/my-work/tasks/page.tsx');
console.log('5. Copy MYWORK_REMINDERS_PAGE_READY.tsx → app/my-work/reminders/page.tsx');
console.log('\n6. Restart dev server: npm run dev\n');
