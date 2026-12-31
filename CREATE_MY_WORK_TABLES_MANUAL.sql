-- Create My Work Tables - Manual SQL Script
-- Paste this directly into PGAdmin Query Editor if db push fails

-- ============================================================================
-- TABLE 1: project_memos (Memos/Notes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS project_memos (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL,
  scope VARCHAR(255) DEFAULT 'PERSONAL',
  site_id INTEGER,
  title VARCHAR(255),
  memo_text TEXT NOT NULL,
  input_mode VARCHAR(255) DEFAULT 'MANUAL',
  voice_session_id INTEGER,
  created_by INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  CONSTRAINT project_memos_company_fk FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT project_memos_site_fk FOREIGN KEY (site_id) REFERENCES sites(id),
  CONSTRAINT project_memos_created_by_fk FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS project_memos_company_id_idx ON project_memos(company_id);
CREATE INDEX IF NOT EXISTS project_memos_company_created_by_idx ON project_memos(company_id, created_by);
CREATE INDEX IF NOT EXISTS project_memos_company_site_created_at_idx ON project_memos(company_id, site_id, created_at);
CREATE INDEX IF NOT EXISTS project_memos_company_scope_idx ON project_memos(company_id, scope);

-- ============================================================================
-- TABLE 2: project_tasks (Tasks & Reminders)
-- ============================================================================
CREATE TABLE IF NOT EXISTS project_tasks (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL,
  account_id INTEGER,
  scope VARCHAR(255) DEFAULT 'PERSONAL',
  site_id INTEGER,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  item_type VARCHAR(255) DEFAULT 'TASK',
  priority VARCHAR(255) DEFAULT 'NORMAL',
  status VARCHAR(255) DEFAULT 'OPEN',
  due_at TIMESTAMP NOT NULL,
  reminder_at TIMESTAMP,
  assigned_to INTEGER,
  created_by INTEGER NOT NULL,
  source_memo_id INTEGER,
  input_mode VARCHAR(255) DEFAULT 'MANUAL',
  completed_at TIMESTAMP,
  completed_by INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  
  CONSTRAINT project_tasks_company_fk FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT project_tasks_account_fk FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE SET NULL,
  CONSTRAINT project_tasks_site_fk FOREIGN KEY (site_id) REFERENCES sites(id),
  CONSTRAINT project_tasks_created_by_fk FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT project_tasks_assigned_to_fk FOREIGN KEY (assigned_to) REFERENCES users(id),
  CONSTRAINT project_tasks_completed_by_fk FOREIGN KEY (completed_by) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS project_tasks_company_id_idx ON project_tasks(company_id);
CREATE INDEX IF NOT EXISTS project_tasks_company_account_due_at_idx ON project_tasks(company_id, account_id, due_at);
CREATE INDEX IF NOT EXISTS project_tasks_company_assigned_to_due_at_status_idx ON project_tasks(company_id, assigned_to, due_at, status);
CREATE INDEX IF NOT EXISTS project_tasks_company_created_by_due_at_idx ON project_tasks(company_id, created_by, due_at);
CREATE INDEX IF NOT EXISTS project_tasks_company_site_due_at_idx ON project_tasks(company_id, site_id, due_at);
CREATE INDEX IF NOT EXISTS project_tasks_company_item_type_reminder_at_status_idx ON project_tasks(company_id, item_type, reminder_at, status);

-- ============================================================================
-- TABLE 3: voice_sessions (Voice Recording Metadata)
-- ============================================================================
CREATE TABLE IF NOT EXISTS voice_sessions (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL,
  created_by INTEGER NOT NULL,
  storage_reference VARCHAR(255),
  original_language VARCHAR(255),
  raw_transcript TEXT,
  normalized_text TEXT,
  extracted_json JSONB,
  status VARCHAR(255) DEFAULT 'UPLOADED',
  provider VARCHAR(255),
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  expires_at TIMESTAMP,
  
  CONSTRAINT voice_sessions_company_fk FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT voice_sessions_created_by_fk FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS voice_sessions_company_id_idx ON voice_sessions(company_id);
CREATE INDEX IF NOT EXISTS voice_sessions_company_created_by_created_at_idx ON voice_sessions(company_id, created_by, created_at);
CREATE INDEX IF NOT EXISTS voice_sessions_status_idx ON voice_sessions(status);

-- ============================================================================
-- TABLE 4: app_notifications (Notifications)
-- ============================================================================
CREATE TABLE IF NOT EXISTS app_notifications (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  notification_type VARCHAR(255) NOT NULL,
  reference_type VARCHAR(255) NOT NULL,
  reference_id INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT app_notifications_company_fk FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT app_notifications_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT app_notifications_task_fk FOREIGN KEY (reference_id) REFERENCES project_tasks(id) ON DELETE CASCADE,
  CONSTRAINT app_notifications_unique UNIQUE (company_id, user_id, reference_type, reference_id, notification_type)
);

CREATE INDEX IF NOT EXISTS app_notifications_company_id_idx ON app_notifications(company_id);
CREATE INDEX IF NOT EXISTS app_notifications_user_id_idx ON app_notifications(user_id);
CREATE INDEX IF NOT EXISTS app_notifications_is_read_idx ON app_notifications(is_read);

-- ============================================================================
-- TABLE 5: task_reminder_events (Reminder Events)
-- ============================================================================
CREATE TABLE IF NOT EXISTS task_reminder_events (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL,
  task_id INTEGER NOT NULL,
  scheduled_at TIMESTAMP NOT NULL,
  event_type VARCHAR(255) NOT NULL,
  created_by INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT task_reminder_events_company_fk FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  CONSTRAINT task_reminder_events_task_fk FOREIGN KEY (task_id) REFERENCES project_tasks(id) ON DELETE CASCADE,
  CONSTRAINT task_reminder_events_created_by_fk FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS task_reminder_events_company_id_idx ON task_reminder_events(company_id);
CREATE INDEX IF NOT EXISTS task_reminder_events_task_id_idx ON task_reminder_events(task_id);
CREATE INDEX IF NOT EXISTS task_reminder_events_scheduled_at_idx ON task_reminder_events(scheduled_at);

-- ============================================================================
-- VERIFICATION
-- ============================================================================
-- Run these to verify tables were created:
/*
SELECT table_name FROM information_schema.tables 
WHERE table_schema='public' 
AND table_name IN ('project_memos', 'project_tasks', 'voice_sessions', 'app_notifications', 'task_reminder_events')
ORDER BY table_name;

-- Should show:
-- app_notifications
-- project_memos
-- project_tasks
-- task_reminder_events
-- voice_sessions
*/
