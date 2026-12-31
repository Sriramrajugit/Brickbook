/*
  DATABASE MIGRATION REQUIRED

  Run these commands in sequence:

  1. Navigate to project root:
     cd "C:\My Data\Workspace\Ledger"

  2. Create migration:
     npx prisma migrate dev --name add_mywork_memos_tasks

  3. This will:
     - Create database tables: project_memos, project_tasks, voice_sessions, app_notifications, task_reminder_events
     - Update relationships in companies and users tables
     - Generate Prisma client

  Schema changes made:
  - Added ProjectMemo model (notes)
  - Added ProjectTask model (tasks + reminders)
  - Added VoiceSession model (voice processing)
  - Added AppNotification model (in-app notifications)
  - Added TaskReminderEvent model (audit trail)
  - Updated Company model with relations
  - Updated User model with relations
  - Updated Site model with relations

  Tables created:
  - project_memos (scope: PERSONAL/PROJECT)
  - project_tasks (itemType: TASK/REMINDER, status: OPEN/IN_PROGRESS/COMPLETED/CANCELLED)
  - voice_sessions (status: UPLOADED/TRANSCRIBED/EXTRACTED/FAILED)
  - app_notifications (notificationType: REMINDER_DUE/TASK_ASSIGNED)
  - task_reminder_events (eventType: CREATED/SNOOZED/FIRED/COMPLETED)
*/
export const MIGRATION_NOTES = `
Execute this command in your terminal to create the database migration:
npx prisma migrate dev --name add_mywork_memos_tasks

This will update your PostgreSQL database with the My Work module schema.
`;
