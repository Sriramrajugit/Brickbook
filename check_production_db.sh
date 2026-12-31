#!/bin/bash
# Database Verification Script - Run this to check production

# ============================================================================
# QUICK CHECK - Run this FIRST to see if My Work tables exist in production
# ============================================================================

echo "🔍 Checking Production Database for My Work Tables..."
echo ""

# Run this command against your production database:
psql -U postgres -d brickbook -h your-production-host.com << 'EOF'

-- Check 1: Do My Work tables exist?
SELECT 
  COUNT(*) as tables_found,
  CASE 
    WHEN COUNT(*) = 5 THEN '✅ ALL TABLES EXIST - Ready to deploy'
    WHEN COUNT(*) > 0 THEN '⚠️ PARTIAL TABLES - Need to sync'
    ELSE '❌ NO TABLES - Need to create'
  END as status
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events');

-- Check 2: List which ones exist
SELECT 
  table_name,
  CASE 
    WHEN table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events') 
      THEN 'My Work Table'
    ELSE 'Other'
  END as category
FROM information_schema.tables 
WHERE table_schema = 'public'
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name;

EOF

echo ""
echo "🔗 Also verify these core tables exist:"
echo ""

psql -U postgres -d brickbook -h your-production-host.com -c \
  "SELECT table_name, 'EXISTS' as status 
   FROM information_schema.tables 
   WHERE table_schema='public' AND table_name IN ('companies', 'users', 'accounts', 'sites', 'advances')
   ORDER BY table_name;"

echo ""
echo "==============================================================================="
echo "RESULTS SUMMARY"
echo "==============================================================================="
echo ""
echo "If you see all 5 My Work tables → SCENARIO A - Ready to deploy"
echo "If you see 0 tables            → SCENARIO B - Need to create tables"
echo "If you see 1-4 tables          → SCENARIO C - Need to sync tables"
echo ""
