# BrickBook – Memo & Tasks Module
## Functional Specification, Technical Architecture, Database Schema and API Design

**Version:** 1.0  
**Status:** Finalized for Implementation  
**Platform:** BrickBook Web Application  
**Technology:** React.js, Node.js, PostgreSQL  
**Module Name:** My Work  
**Dashboard Widget:** My Week

---

# 1. Business Objective

The purpose of this module is to provide BrickBook users with a simple way to capture daily activities, tasks, reminders and project observations.

Users should be able to:

- Record daily work-related notes.
- Create personal tasks.
- Assign tasks to employees.
- Create reminders with a specific date and time.
- Record notes and tasks using voice.
- Convert voice recordings into structured notes, tasks and reminders using AI.
- View weekly tasks and upcoming reminders on the dashboard.
- Track completion and overdue activities.
- Separate personal activities from project-related activities.

The module should be lightweight and easy to use, particularly for construction companies where project owners, site engineers and supervisors may prefer speaking rather than typing.

## 1.1 Key design principle

The module must work independently of BrickBook's existing Transaction functionality.

Voice recognition, AI extraction and task creation will be developed as reusable services. These services may later be reused by the Transaction module, but no existing transaction functionality should be modified in this release.

---

# 2. Module Structure

Main menu:

**My Work**

1. Dashboard – My Week
2. My Tasks
3. Assigned Tasks
4. Reminders
5. Notes

The dashboard should provide a consolidated view rather than forcing users to navigate between multiple screens.

# 3. User Roles and Ownership

The module supports both personal tasks and assigned tasks.

## 3.1 My Tasks

Tasks created for the logged-in user.

Examples:
- Call supplier regarding pending cement payment.
- Review today's site expenses.
- Prepare tomorrow's material requirement.

The creator and task owner may be the same person.

## 3.2 Assigned Tasks

Tasks created by a manager or project owner and assigned to another employee.

Example:

Project: Green Villa  
Task: Complete first-floor electrical work  
Assigned to: Site Supervisor  
Due date: 15 December 2026  
Priority: High

The assigned employee should see the task under their Assigned Tasks / My Tasks view.

## 3.3 Personal and Project-wise visibility

Every task and memo must support two scopes:

**PERSONAL**
- Not associated with a project.
- Visible only to its owner and permitted administrative users.
- Not included in project reports.

**PROJECT**
- Associated with a BrickBook project.
- Visible to permitted users of that project, subject to role permissions.
- Can be assigned to project employees.

A user must not be able to access another tenant's data.

## 3.4 Permission matrix

| Action | Owner/Admin | Manager | Employee |
|---|---|---|---|
| Create personal task | Yes | Yes | Yes |
| Create project task | Yes | Yes | Permission-based |
| View own tasks | Yes | Yes | Yes |
| View assigned tasks | Yes | Yes | Yes |
| Assign tasks | Yes | Yes | Permission-based |
| Update assigned task status | Yes | Yes | Own assigned tasks |
| View project notes | Yes | Yes | Permission-based |
| Delete own personal task | Yes | Yes | Yes |
| Delete another user's task | Yes | Permission-based | No |

All permissions must be validated by the backend. Hiding buttons in React is not sufficient security.

# 4. Functional Screen Design

## 4.1 Screen A – My Work Dashboard

The dashboard should provide a weekly overview from Monday to Sunday.

### Section 1: Summary cards

Display four summary cards:

- Total Tasks
- Completed
- Pending
- Overdue

Example:

| Total | Completed | Pending | Overdue |
|---:|---:|---:|---:|
| 18 | 7 | 9 | 2 |

These counts should reflect the selected week, with overdue items clearly distinguished.

### Section 2: Weekly date selector

Display a seven-day strip.

Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday

Each date should display:
- Number of tasks due.
- Number of completed tasks.
- Highlight for the current date.
- Indicator for overdue activities where relevant.

Default selection: Current week, Monday to Sunday.

Navigation:
- Previous Week
- Current Week
- Next Week

### Section 3: Today's Tasks

Display:
- Task title
- Project name or Personal
- Assigned employee
- Due time
- Priority
- Current status

Actions:
- Mark Complete
- Edit
- View Details

### Section 4: Upcoming Reminders

Display:
- Reminder description
- Date and time
- Project/personal label
- Done
- Snooze

Snooze options:
- 15 minutes
- 1 hour
- Tomorrow
- Custom date/time

### Section 5: Recent Notes

Display the latest notes created by the logged-in user, including project notes where the user has permission.

Provide a quick action to open the complete note.

## 4.2 Screen B – Create Memo / Task / Reminder

This is the primary capture screen.

### Suggested layout

**Header:** Create New Entry

**Entry Type:**
- Note
- Task
- Reminder

**Scope:**
- Personal
- Project

**Project:** Optional for Personal; required for Project scope.

**Title:** Required for Task and Reminder. Optional for Note.

**Description:** Main content field.

**Due Date:** Required for Task and Reminder.

**Reminder Date & Time:** Required for Reminder.

**Priority:**
- Low
- Normal
- High

**Assigned To:** Optional for tasks, subject to permission.

**Voice Input:** Microphone button for recording.

**Actions:**
- Save
- Save & Add Another
- Cancel

### Field behaviour

| Field | Note | Task | Reminder |
|---|---|---|---|
| Title | Optional | Required | Required |
| Description | Required | Optional | Optional |
| Project | Optional | Optional for Personal; required for Project | Same |
| Due date | Not required | Required | Required |
| Reminder time | Not required | Optional | Required |
| Priority | Optional | Optional | Optional |
| Assigned employee | Not applicable initially | Optional | Not applicable initially |

A reminder is not simply a task with a due date. It has its own notification schedule and acknowledgement status.

## 4.3 Screen C – My Tasks

Tabs:
- All
- Open
- In Progress
- Completed
- Overdue

Filters:
- Week
- Project
- Priority
- Assigned employee

Task list columns:

| Column | Description |
|---|---|
| Task | Task title |
| Project | Project name or Personal |
| Assigned To | Employee |
| Due Date | Expected completion |
| Priority | Low / Normal / High |
| Status | Open / In Progress / Completed |
| Action | View / Edit |

Employees should see their own tasks and tasks assigned to them.

## 4.4 Screen D – Assigned Tasks

This view is intended for users who have permission to assign tasks.

Display:
- Task
- Project
- Assigned employee
- Created by
- Due date
- Priority
- Status

Filters:
- Employee
- Project
- Status
- Due date

Managers should be able to identify pending and overdue work without opening each task individually.

## 4.5 Screen E – Reminders

Display reminders in three sections:

- Upcoming
- Due Today
- Past Due

Actions:
- Mark Done
- Snooze
- Edit
- Cancel

A reminder marked Done must no longer appear as an active notification.

## 4.6 Screen F – Notes

Notes should support:
- Manual text entry.
- Voice transcription.
- Project association.
- Personal notes.
- Created date and author.
- Search by keywords.

Notes are historical observations and should not automatically become tasks.

---

# 5. Voice Input and AI Extraction

Voice is a major part of this module and should be implemented as a reusable service.

## 5.1 Supported languages

- Tamil
- English
- Tamil-English mixed speech (Tanglish)

The transcription provider must be tested against actual colloquial speech before final provider selection.

## 5.2 Voice capture workflow

1. User opens Create Entry.
2. User presses the microphone button.
3. Browser requests microphone permission.
4. User speaks.
5. User presses Stop.
6. Audio is sent to the backend.
7. Cloud speech service generates the transcript.
8. AI analyses the transcript.
9. AI identifies notes, tasks and reminders.
10. BrickBook displays the extracted results.
11. User reviews and edits the results.
12. User confirms Save.

## 5.3 Example voice input

"Tomorrow morning I need to call Kumar regarding pending cement payment. Also arrange 100 cement bags for first floor. Today plastering work is completed."

Expected AI extraction:

**Item 1 – Reminder**
- Title: Call Kumar regarding pending cement payment
- Date: Tomorrow
- Time: Morning
- Type: Reminder

**Item 2 – Task**
- Title: Arrange 100 cement bags for first floor
- Date: Tomorrow
- Type: Task

**Item 3 – Note**
- Description: Plastering work completed today
- Type: Note

The AI should display these as three separate records for user confirmation.

## 5.4 AI extraction rules

- Do not invent amounts, dates, times or project names.
- Do not assume an employee or supplier based only on a partial name.
- Do not generate database IDs.
- Project and employee matching must be performed by BrickBook backend services using the logged-in tenant.
- Ambiguous dates or times must be flagged for user confirmation.
- If a statement is unclear, preserve it as a note rather than creating an unsupported task.
- Never automatically save or assign an extracted task without user confirmation.

## 5.5 Voice data retention

Store the transcript and extracted data for audit and troubleshooting according to the configured retention policy.

Audio files should be temporary and deleted after successful transcription unless a specific retention requirement is introduced later.

---

# 6. Dashboard Business Rules

## 6.1 Weekly period

The weekly period is Monday to Sunday.

All weekly dashboard queries must use the tenant's configured timezone.

For Chennai-based users, the default timezone can be Asia/Kolkata, but the implementation should support tenant-level timezone configuration.

## 6.2 Task counting

Total Tasks = Tasks with due dates falling within the selected Monday–Sunday period.

Completed = Tasks completed from that weekly task set.

Pending = Tasks not completed or cancelled.

Overdue = Open or In Progress tasks whose due date has passed.

Cancelled tasks should not be counted as pending.

Overdue tasks from previous weeks must remain visible in the overdue section, even when the dashboard is showing the current week.

## 6.3 Reminder notifications

Notifications are in-app only.

When a reminder becomes due:
- Create an in-app notification.
- Show the notification badge in the application.
- Display it in the notification panel.
- Allow the user to open the reminder.
- Allow Done or Snooze.

No email, SMS or push notification is included in Phase 1.

---

# 7. Technical Architecture

## 7.1 Architecture overview

React Frontend  
↓  
Node.js REST API  
↓  
Authentication and Tenant Validation  
↓  
My Work Service  
↓  
PostgreSQL Database

Voice processing:

React Voice Component  
↓  
Voice API  
↓  
Cloud Speech-to-Text Provider  
↓  
AI Extraction Service  
↓  
Project / Employee Matching Service  
↓  
User Confirmation  
↓  
My Work Service  
↓  
PostgreSQL

## 7.2 Frontend components

Suggested reusable React components:

- MyWorkDashboard
- MemoTaskForm
- MemoEditor
- TaskList
- AssignedTaskList
- ReminderList
- WeeklyCalendar
- VoiceRecorder
- VoiceTranscriptEditor
- AIExtractionPreview
- InAppNotificationPanel

VoiceRecorder and AIExtractionPreview should be reusable when voice functionality is introduced into Transactions later.

## 7.3 Backend modules

Suggested Node.js service structure:

`modules/my-work/`
- myWork.routes.js
- myWork.controller.js
- myWork.service.js
- myWork.repository.js
- myWork.validation.js
- myWork.permissions.js

`modules/voice/`
- voice.routes.js
- voice.controller.js
- voice.service.js
- transcription.provider.js
- aiExtraction.service.js
- voice.repository.js

`modules/notifications/`
- notification.service.js
- notification.repository.js
- notification.scheduler.js

Keep business logic in services rather than controllers.

## 7.4 Service responsibilities

**MyWorkService**
- Create and update notes.
- Create and update tasks.
- Assign tasks.
- Update task status.
- Retrieve weekly dashboard data.

**VoiceService**
- Receive audio.
- Transcribe audio.
- Call AI extraction.
- Return structured data.

**MatchingService**
- Resolve project names.
- Resolve employee names.
- Validate tenant ownership.
- Return candidate matches.

**NotificationService**
- Generate due reminder notifications.
- Mark notifications read.
- Process snoozed reminders.

**PermissionService**
- Validate personal and project access.
- Validate assignment rights.
- Validate update and delete permissions.

---

# 8. Database Design

Use the existing BrickBook database conventions for primary keys, tenant identifiers, timestamps and soft deletion.

The following schema is a logical implementation proposal. Existing naming conventions and master-table relationships should be reused rather than creating duplicate masters.

## 8.1 Table: project_memos

Stores notes created manually or through voice.

| Column | Type | Description |
|---|---|---|
| id | BIGSERIAL / existing ID type | Primary key |
| tenant_id | Existing tenant ID type | Tenant |
| scope | VARCHAR(20) | PERSONAL / PROJECT |
| project_id | Existing project ID type | Nullable for personal |
| title | VARCHAR(255) | Optional title |
| memo_text | TEXT | Note content |
| input_mode | VARCHAR(20) | MANUAL / VOICE |
| voice_session_id | BIGINT | Optional voice reference |
| created_by | Existing user ID type | Creator |
| created_at | TIMESTAMPTZ | Creation date |
| updated_at | TIMESTAMPTZ | Last update |
| deleted_at | TIMESTAMPTZ | Soft deletion |

Indexes:
- `(tenant_id, created_by, created_at)`
- `(tenant_id, project_id, created_at)`
- `(tenant_id, scope)`

## 8.2 Table: project_tasks

Stores both tasks and reminders.

| Column | Type | Description |
|---|---|---|
| id | BIGSERIAL / existing ID type | Primary key |
| tenant_id | Existing tenant ID type | Tenant |
| scope | VARCHAR(20) | PERSONAL / PROJECT |
| project_id | Existing project ID type | Nullable for personal |
| title | VARCHAR(255) | Task title |
| description | TEXT | Details |
| item_type | VARCHAR(20) | TASK / REMINDER |
| priority | VARCHAR(20) | LOW / NORMAL / HIGH |
| status | VARCHAR(20) | OPEN / IN_PROGRESS / COMPLETED / CANCELLED |
| due_at | TIMESTAMPTZ | Task deadline |
| reminder_at | TIMESTAMPTZ | Reminder notification time |
| assigned_to | Existing user ID type | Nullable |
| created_by | Existing user ID type | Creator |
| source_memo_id | BIGINT | Optional originating note |
| input_mode | VARCHAR(20) | MANUAL / VOICE |
| completed_at | TIMESTAMPTZ | Completion time |
| completed_by | Existing user ID type | Completing user |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update |
| deleted_at | TIMESTAMPTZ | Soft deletion |

Recommended indexes:
- `(tenant_id, assigned_to, due_at, status)`
- `(tenant_id, created_by, due_at)`
- `(tenant_id, project_id, due_at)`
- `(tenant_id, item_type, reminder_at, status)`

Use a consistent database convention for storing timestamps. The API should accept and return ISO 8601 timestamps with timezone information.

### Important rules

- For a personal task, assigned_to should default to the creator.
- For a project task, assigned_to can be another permitted project employee.
- A project task must have a valid project_id.
- A personal task must not expose project data.
- A reminder must have a reminder_at value.
- A completed task must record completed_at and completed_by.
- Reopening a completed task should clear its completion metadata.

## 8.3 Table: voice_sessions

Stores voice processing metadata.

| Column | Type | Description |
|---|---|---|
| id | BIGSERIAL | Primary key |
| tenant_id | Existing tenant ID type | Tenant |
| created_by | Existing user ID type | User |
| storage_reference | TEXT | Temporary audio reference |
| original_language | VARCHAR(30) | Detected/requested language |
| raw_transcript | TEXT | Original transcription |
| normalized_text | TEXT | Normalized transcript |
| extracted_json | JSONB | AI output |
| status | VARCHAR(20) | UPLOADED / TRANSCRIBED / EXTRACTED / FAILED |
| provider | VARCHAR(50) | Transcription provider |
| error_message | TEXT | Error details |
| created_at | TIMESTAMPTZ | Creation |
| processed_at | TIMESTAMPTZ | Processing completion |
| expires_at | TIMESTAMPTZ | Audio cleanup deadline |

## 8.4 Table: app_notifications

Stores in-app notifications.

| Column | Type | Description |
|---|---|---|
| id | BIGSERIAL | Primary key |
| tenant_id | Existing tenant ID type | Tenant |
| user_id | Existing user ID type | Recipient |
| notification_type | VARCHAR(50) | REMINDER_DUE / TASK_ASSIGNED |
| reference_type | VARCHAR(30) | TASK / REMINDER |
| reference_id | BIGINT | Related record |
| title | VARCHAR(255) | Notification title |
| message | TEXT | Notification text |
| is_read | BOOLEAN | Read status |
| read_at | TIMESTAMPTZ | Read time |
| created_at | TIMESTAMPTZ | Creation time |

Recommended unique constraint for reminder notifications:

`(tenant_id, user_id, reference_type, reference_id, notification_type)`

This prevents duplicate notification creation for the same reminder event. If recurring notifications or repeated snoozes are introduced later, add a separate event/occurrence identifier.

## 8.5 Table: task_reminder_events (recommended)

Stores reminder scheduling and snooze history.

| Column | Type | Description |
|---|---|---|
| id | BIGSERIAL | Primary key |
| tenant_id | Existing tenant ID type | Tenant |
| task_id | BIGINT | Related task/reminder |
| scheduled_at | TIMESTAMPTZ | Notification due time |
| event_type | VARCHAR(20) | CREATED / SNOOZED / FIRED / COMPLETED |
| created_by | Existing user ID type | User |
| created_at | TIMESTAMPTZ | Event timestamp |

This provides an audit trail for reminder changes.

## 8.6 Database constraints

Implement:
- Foreign keys to tenant, project and employee/user masters.
- Valid enum/check constraints for scope, type, priority and status.
- Tenant-aware validation for every referenced record.
- Indexes for dashboard and notification queries.
- Soft deletion where consistent with BrickBook's existing approach.

Do not assume that a matching project or employee ID is valid simply because the ID exists. Validate that it belongs to the same tenant and is accessible to the user.

---

# 9. API Design

All APIs should follow existing BrickBook authentication, response and error conventions.

Tenant identity must be derived from the authenticated session/token, not trusted from a request-body tenant_id.

## 9.1 Notes APIs

### Create note
`POST /api/my-work/notes`

Request:

```json
{
  "scope": "PROJECT",
  "project_id": 101,
  "title": "Daily Site Update",
  "memo_text": "Plastering work completed today.",
  "input_mode": "MANUAL"
}
```

### List notes
`GET /api/my-work/notes`

Query parameters:
- project_id
- scope
- from_date
- to_date
- search
- page
- limit

### Get note
`GET /api/my-work/notes/:id`

### Update note
`PUT /api/my-work/notes/:id`

### Delete note
`DELETE /api/my-work/notes/:id`

## 9.2 Tasks APIs

### Create task
`POST /api/my-work/tasks`

Request:

```json
{
  "scope": "PROJECT",
  "project_id": 101,
  "title": "Arrange cement bags for first floor",
  "description": "Arrange 100 bags.",
  "item_type": "TASK",
  "priority": "HIGH",
  "due_at": "2026-12-12T10:00:00+05:30",
  "assigned_to": 205,
  "input_mode": "VOICE"
}
```

### List tasks
`GET /api/my-work/tasks`

Query parameters:
- view: MY / ASSIGNED / ALL
- scope: PERSONAL / PROJECT
- project_id
- assigned_to
- status
- priority
- from_date
- to_date
- overdue
- page
- limit

The backend must determine which records the user is authorized to see.

### Get task
`GET /api/my-work/tasks/:id`

### Update task
`PUT /api/my-work/tasks/:id`

### Update status
`PATCH /api/my-work/tasks/:id/status`

Request:

```json
{
  "status": "COMPLETED"
}
```

### Assign task
`PATCH /api/my-work/tasks/:id/assign`

Request:

```json
{
  "assigned_to": 205
}
```

### Cancel task
`PATCH /api/my-work/tasks/:id/cancel`

## 9.3 Reminders APIs

Reminders use the same underlying task table but are exposed through reminder-specific operations.

### Create reminder
`POST /api/my-work/reminders`

Request:

```json
{
  "scope": "PERSONAL",
  "title": "Call Kumar regarding cement payment",
  "description": "Follow up on pending payment.",
  "due_at": "2026-12-12T09:00:00+05:30",
  "reminder_at": "2026-12-12T08:45:00+05:30",
  "priority": "NORMAL"
}
```

### List reminders
`GET /api/my-work/reminders`

### Complete reminder
`PATCH /api/my-work/reminders/:id/complete`

### Snooze reminder
`PATCH /api/my-work/reminders/:id/snooze`

Request:

```json
{
  "reminder_at": "2026-12-12T10:00:00+05:30"
}
```

### Update reminder
`PUT /api/my-work/reminders/:id`

## 9.4 Dashboard API

`GET /api/my-work/dashboard/weekly`

Query:

- week_start
- project_id
- scope

Example:

`GET /api/my-work/dashboard/weekly?week_start=2026-12-07`

Response:

```json
{
  "week_start": "2026-12-07",
  "week_end": "2026-12-13",
  "summary": {
    "total": 18,
    "completed": 7,
    "pending": 9,
    "overdue": 2
  },
  "daily_tasks": [],
  "today_tasks": [],
  "upcoming_reminders": [],
  "recent_notes": []
}
```

The server must calculate the week boundaries and counts using the configured timezone and the agreed Monday–Sunday rule.

## 9.5 Voice APIs

### Create voice session
`POST /api/voice/session`

### Upload audio
`POST /api/voice/:id/audio`

Use multipart/form-data.

### Transcribe
`POST /api/voice/:id/transcribe`

### Extract structured items
`POST /api/voice/:id/extract`

### Retrieve session
`GET /api/voice/:id`

### Delete session
`DELETE /api/voice/:id`

Example extraction response:

```json
{
  "session_id": 501,
  "status": "EXTRACTED",
  "items": [
    {
      "type": "REMINDER",
      "title": "Call Kumar regarding pending cement payment",
      "due_date": "2026-12-12",
      "due_time": null,
      "confidence": 0.91
    },
    {
      "type": "TASK",
      "title": "Arrange 100 cement bags for first floor",
      "due_date": "2026-12-12",
      "confidence": 0.95
    },
    {
      "type": "NOTE",
      "title": "Daily Site Update",
      "description": "Plastering work completed today.",
      "confidence": 0.97
    }
  ]
}
```

Confidence is an AI signal, not a guarantee. The UI must always permit review and editing.

The final save operation should use the normal Notes, Tasks and Reminders APIs. This keeps AI extraction separate from business data persistence.

## 9.6 Notification APIs

`GET /api/notifications`

`GET /api/notifications/unread-count`

`PATCH /api/notifications/:id/read`

`PATCH /api/notifications/read-all`

All notification retrieval and update operations must be scoped to the logged-in user and tenant.

---

# 10. Notification Processing

The application should run a background scheduler to identify due reminders.

Recommended initial interval: every minute.

Processing logic:

1. Find active reminders where reminder_at is due.
2. Check whether the reminder is completed or cancelled.
3. Check whether a notification has already been created for the current reminder occurrence.
4. Create an in-app notification.
5. Mark the reminder event as fired.
6. Update the dashboard notification count.

The scheduler must be idempotent so repeated executions do not create duplicate notifications.

For the first release, the notification badge and notification panel should update on refresh or through the application's existing polling mechanism. Real-time WebSocket support is optional.

---

# 11. Validation and Error Handling

Validate all user inputs on the backend.

Examples:

- Project scope requires a valid project.
- Personal scope must not accept an unrelated project reference.
- Task requires a title and due date.
- Reminder requires a title, due date and reminder time.
- Assigned employee must be active and permitted for that project.
- Completed tasks cannot be silently modified as open tasks.
- Unauthorized users cannot edit or delete another user's personal records.
- A user cannot read another tenant's voice session.
- A deleted or completed reminder must not generate a new due notification.

Use consistent API errors, including validation errors, permission errors, not-found errors and provider-processing errors.

---

# 12. Security and Audit

Security requirements:

- Use existing authentication middleware.
- Derive tenant_id from the authenticated user context.
- Validate project membership and employee access.
- Apply tenant filtering in every repository query.
- Validate access to every record by ID.
- Never trust project_id, assigned_to or tenant_id directly from AI output.
- Use secure temporary storage for audio.
- Restrict audio upload size and supported formats.
- Do not expose cloud provider API keys in React.
- Log task creation, assignment, status changes and reminder changes.

The module must not bypass BrickBook's existing RBAC model.

---

# 13. Recommended Implementation Phases

## Phase 1 – Core Memo & Tasks

- My Work menu.
- Memo creation and listing.
- Personal and project scope.
- Task creation.
- Task assignment.
- Task list and filters.
- Task status management.
- My Week dashboard.

## Phase 2 – Reminders

- Reminder creation.
- Reminder scheduling.
- In-app notifications.
- Snooze and Done actions.
- Notification badge and notification panel.

## Phase 3 – Voice and AI

- Microphone recording.
- Cloud transcription.
- Tamil, English and Tanglish testing.
- Transcript editing.
- AI extraction.
- Review and confirmation screen.
- Save extracted notes, tasks and reminders.

## Phase 4 – Enhancements

- Project-wise task reporting.
- Employee task performance view.
- Search and advanced filters.
- Improved dashboard visualisations.
- Optional real-time notification updates.

Do not start with all enhancements together. First validate that users consistently use the manual memo/task workflow, then introduce voice.

---

# 14. Acceptance Criteria

The first release should be considered ready when:

1. A user can create and view personal notes.
2. A user can create personal tasks.
3. A permitted manager can create and assign project tasks.
4. Assigned employees can see their tasks.
5. Users can update task status.
6. Personal and project-wise visibility is enforced.
7. Dashboard displays Monday–Sunday weekly tasks correctly.
8. Overdue tasks are identified correctly.
9. Users can create reminders with a date and time.
10. Due reminders generate in-app notifications.
11. Users can mark reminders Done or Snooze.
12. Users cannot access another tenant's records.
13. All actions follow existing RBAC rules.
14. The existing Transaction module continues to work without changes.

Voice acceptance criteria:

15. User can record audio from the Memo screen.
16. Tamil, English and mixed-language speech can be transcribed to an acceptable level.
17. AI can identify notes, tasks and reminders.
18. Extracted records can be reviewed and edited before saving.
19. AI cannot independently post or assign records without confirmation.
20. Failed transcription or extraction does not create incomplete business records.

---

# 15. Final Technical Recommendations

1. Reuse the existing BrickBook tenant, user, employee and project master tables.
2. Keep notes and tasks in separate tables because they have different lifecycle requirements.
3. Keep reminders as a task subtype with a dedicated reminder timestamp and event history.
4. Use a separate voice session table for transcription and AI processing.
5. Use a separate notification table for in-app notifications.
6. Keep all voice and AI functionality independent of the existing Transaction module.
7. Build the My Week dashboard from a dedicated aggregated API rather than making multiple frontend calls.
8. Use backend permission checks for every operation.
9. Store timestamps consistently and calculate weekly boundaries in the tenant's timezone.
10. Make the voice module reusable for future Transaction integration.

## Final Scope

The first deliverable is a standalone My Work module containing:

- My Week Dashboard
- Memo / Notes
- My Tasks
- Assigned Tasks
- Reminders
- In-app Notifications
- Voice Input and AI Extraction

**The existing BrickBook Transaction screen and its business logic remain untouched in this release.**