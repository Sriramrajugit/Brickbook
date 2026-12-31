#!/usr/bin/env node

/**
 * Setup Script: Create API Routes Directory Structure for My Work Module
 * Run with: node setup-mywork-api.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const appDir = path.join(__dirname, 'app');
const apiDir = path.join(appDir, 'api');
const myworkApiDir = path.join(apiDir, 'my-work');

const dirs = [
  myworkApiDir,
  path.join(myworkApiDir, 'tasks'),
  path.join(myworkApiDir, 'tasks', '[id]'),
  path.join(myworkApiDir, 'reminders'),
  path.join(myworkApiDir, 'reminders', '[id]'),
  path.join(myworkApiDir, 'reminders', '[id]', 'complete'),
  path.join(myworkApiDir, 'reminders', '[id]', 'snooze'),
  path.join(myworkApiDir, 'memos'),
  path.join(myworkApiDir, 'memos', '[id]'),
];

console.log('🔨 Creating My Work API routes directory structure...\n');

dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created: ${path.relative(apiDir, dir)}`);
  } else {
    console.log(`⚠️  Already exists: ${path.relative(apiDir, dir)}`);
  }
});

console.log('\n✅ API directory structure created!\n');
console.log('📋 You can now create the route.ts files in these directories\n');
