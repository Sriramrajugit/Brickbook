-- Check Production Database - My Work Tables Verification
-- Run this against your production PostgreSQL database

-- 1. List ALL tables in public schema
SELECT 
  table_name, 
  table_schema,
  table_type
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- 2. Check specifically for My Work tables
SELECT 
  table_name,
  CASE 
    WHEN table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events') 
      THEN '✅ EXISTS'
    ELSE '❌ MISSING'
  END as status
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name;

-- 3. Check for missing My Work tables
SELECT 
  'project_memos' as table_name, 
  CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='project_memos' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END as status
UNION ALL
SELECT 'project_tasks', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='project_tasks' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
UNION ALL
SELECT 'voice_sessions', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='voice_sessions' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
UNION ALL
SELECT 'app_notifications', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='app_notifications' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
UNION ALL
SELECT 'task_reminder_events', CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='task_reminder_events' AND table_schema='public') THEN '✅ EXISTS' ELSE '❌ MISSING' END
ORDER BY table_name;

-- 4. Count rows in each table (if they exist)
SELECT 'project_memos' as table_name, (SELECT COUNT(*) FROM project_memos) as row_count
UNION ALL
SELECT 'project_tasks', (SELECT COUNT(*) FROM project_tasks)
UNION ALL
SELECT 'voice_sessions', (SELECT COUNT(*) FROM voice_sessions)
UNION ALL
SELECT 'app_notifications', (SELECT COUNT(*) FROM app_notifications)
UNION ALL
SELECT 'task_reminder_events', (SELECT COUNT(*) FROM task_reminder_events);

-- 5. Check column details for My Work tables (if they exist)
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name, ordinal_position;

-- 6. Check foreign key constraints
SELECT 
  constraint_name,
  table_name,
  column_name
FROM information_schema.key_column_usage
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name, constraint_name;

-- 7. Check if Advance has transactionId for cascade delete
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'advances'
ORDER BY ordinal_position;

-- 8. Check all indexes on My Work tables
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY tablename, indexname;
