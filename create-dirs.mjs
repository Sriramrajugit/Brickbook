import fs from 'fs';
import path from 'path';

const __dirname = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');

const myworkApiDir = path.join(__dirname, 'app', 'api', 'my-work');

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

dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created: ${dir}`);
  } else {
    console.log(`⚠️  Already exists: ${dir}`);
  }
});

console.log('\n✅ Directories ready!');
