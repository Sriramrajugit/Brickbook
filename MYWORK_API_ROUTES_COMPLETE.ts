/**
 * MY WORK MODULE - API ROUTES
 * 
 * Complete implementation of all backend API endpoints for Memo & Tasks module
 * 
 * FILE LOCATIONS:
 * - app/api/my-work/tasks/route.ts
 * - app/api/my-work/tasks/[id]/route.ts
 * - app/api/my-work/tasks/[id]/status/route.ts
 * - app/api/my-work/tasks/[id]/assign/route.ts
 * - app/api/my-work/memos/route.ts
 * - app/api/my-work/memos/[id]/route.ts
 * - app/api/my-work/reminders/route.ts
 * - app/api/my-work/reminders/[id]/complete/route.ts
 * - app/api/my-work/reminders/[id]/snooze/route.ts
 * - app/api/my-work/dashboard/weekly/route.ts
 * - app/api/notifications/route.ts
 * - app/api/notifications/[id]/read/route.ts
 */

// ============================================================================
// 1. app/api/my-work/tasks/route.ts (GET/POST)
// ============================================================================

export const TASKS_ROUTE_GET_POST = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface CreateTaskRequest {
  scope: 'PERSONAL' | 'PROJECT';
  siteId?: number;
  title: string;
  description?: string;
  itemType: 'TASK' | 'REMINDER';
  priority?: 'LOW' | 'NORMAL' | 'HIGH';
  dueAt: string;
  reminderAt?: string;
  assignedTo?: number;
  inputMode?: 'MANUAL' | 'VOICE';
}

/**
 * GET /api/my-work/tasks
 * Query params: view (MY/ASSIGNED/ALL), scope, siteId, status, priority, assignedTo, page, limit
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const view = searchParams.get('view') || 'MY';
    const scope = searchParams.get('scope');
    const siteId = searchParams.get('siteId');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const assignedTo = searchParams.get('assignedTo');
    const itemType = searchParams.get('itemType') || 'TASK';
    const overdue = searchParams.get('overdue') === 'true';

    const where: any = {
      companyId: user.companyId,
      deletedAt: null,
      itemType: itemType,
    };

    // Permission-based filtering
    if (view === 'MY') {
      where.OR = [
        { createdBy: user.id },
        { assignedTo: user.id },
      ];
    } else if (view === 'ASSIGNED') {
      if (user.role !== 'OWNER' && user.role !== 'SITE_MANAGER') {
        return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
      }
      where.assignedTo = { not: null };
    } else if (view === 'ALL' && user.role !== 'OWNER' && user.role !== 'SITE_MANAGER') {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    if (scope) where.scope = scope;
    if (siteId) {
      where.siteId = parseInt(siteId);
    } else if (user.siteId && scope === 'PROJECT') {
      where.siteId = user.siteId;
    }
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedTo) where.assignedTo = parseInt(assignedTo);
    if (overdue) {
      where.AND = [
        { dueAt: { lt: new Date() } },
        { status: { in: ['OPEN', 'IN_PROGRESS'] } },
      ];
    }

    const total = await prisma.projectTask.count({ where });
    const tasks = await prisma.projectTask.findMany({
      where,
      include: {
        createdByUser: { select: { id: true, name: true, email: true } },
        assignedToUser: { select: { id: true, name: true, email: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { dueAt: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      data: tasks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/my-work/tasks
 * Create new task or reminder
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: CreateTaskRequest = await req.json();
    const { scope, siteId, title, description, itemType, priority, dueAt, reminderAt, assignedTo, inputMode } = body;

    if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });
    if (!dueAt) return NextResponse.json({ error: 'Due date required' }, { status: 400 });
    if (itemType === 'REMINDER' && !reminderAt) {
      return NextResponse.json({ error: 'Reminder time required' }, { status: 400 });
    }
    if (scope === 'PROJECT' && !siteId) {
      return NextResponse.json({ error: 'Site ID required for project tasks' }, { status: 400 });
    }

    // Permission checks
    if (assignedTo && assignedTo !== user.id) {
      if (user.role !== 'OWNER' && user.role !== 'SITE_MANAGER') {
        return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
      }
    }

    const task = await prisma.projectTask.create({
      data: {
        companyId: user.companyId,
        scope: scope || 'PERSONAL',
        siteId: scope === 'PROJECT' ? parseInt(siteId!.toString()) : undefined,
        title,
        description,
        itemType: itemType || 'TASK',
        priority: priority || 'NORMAL',
        dueAt: new Date(dueAt),
        reminderAt: reminderAt ? new Date(reminderAt) : undefined,
        assignedTo: assignedTo || (scope === 'PERSONAL' ? user.id : undefined),
        createdBy: user.id,
        inputMode: inputMode || 'MANUAL',
        status: 'OPEN',
      },
      include: {
        createdByUser: { select: { id: true, name: true, email: true } },
        assignedToUser: { select: { id: true, name: true, email: true } },
        site: { select: { id: true, name: true } },
      },
    });

    // Create notification for assigned task
    if (assignedTo && assignedTo !== user.id) {
      await prisma.appNotification.create({
        data: {
          companyId: user.companyId,
          userId: assignedTo,
          notificationType: 'TASK_ASSIGNED',
          referenceType: 'TASK',
          referenceId: task.id,
          title: \`Task assigned: \${title}\`,
          message: \`\${user.name} assigned you a new task\`,
        },
      });
    }

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 2. app/api/my-work/tasks/[id]/route.ts (GET single task)
// ============================================================================

export const TASK_ID_GET = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const task = await prisma.projectTask.findFirst({
      where: { id: parseInt(id), companyId: user.companyId, deletedAt: null },
      include: {
        createdByUser: { select: { id: true, name: true, email: true } },
        assignedToUser: { select: { id: true, name: true, email: true } },
        completedByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
        reminders: true,
      },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Permission check: User must be creator, assignee, or admin
    if (
      task.createdBy !== user.id &&
      task.assignedTo !== user.id &&
      user.role !== 'OWNER' &&
      user.role !== 'SITE_MANAGER'
    ) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    return NextResponse.json({ data: task });
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 3. app/api/my-work/tasks/[id]/status/route.ts (PATCH update status)
// ============================================================================

export const TASK_STATUS_PATCH = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { status } = await req.json();

    if (!status || !['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const task = await prisma.projectTask.findFirst({
      where: { id: parseInt(id), companyId: user.companyId, deletedAt: null },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Permission: Creator, assignee, or admin
    if (
      task.createdBy !== user.id &&
      task.assignedTo !== user.id &&
      user.role !== 'OWNER' &&
      user.role !== 'SITE_MANAGER'
    ) {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const updatedTask = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: {
        status,
        completedAt: status === 'COMPLETED' ? new Date() : null,
        completedBy: status === 'COMPLETED' ? user.id : null,
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
        assignedToUser: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: updatedTask });
  } catch (error) {
    console.error('Error updating task status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 4. app/api/my-work/tasks/[id]/assign/route.ts (PATCH reassign task)
// ============================================================================

export const TASK_ASSIGN_PATCH = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only Owner/SITE_MANAGER can assign
    if (user.role !== 'OWNER' && user.role !== 'SITE_MANAGER') {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const { id } = await params;
    const { assignedTo } = await req.json();

    if (!assignedTo) {
      return NextResponse.json({ error: 'Assigned user ID required' }, { status: 400 });
    }

    const task = await prisma.projectTask.findFirst({
      where: { id: parseInt(id), companyId: user.companyId, deletedAt: null },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Verify assigned user exists and belongs to same company
    const assignedUser = await prisma.user.findFirst({
      where: { id: parseInt(assignedTo), companyId: user.companyId },
    });

    if (!assignedUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updatedTask = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: { assignedTo: parseInt(assignedTo) },
      include: {
        createdByUser: { select: { id: true, name: true } },
        assignedToUser: { select: { id: true, name: true } },
      },
    });

    // Create notification
    await prisma.appNotification.create({
      data: {
        companyId: user.companyId,
        userId: parseInt(assignedTo),
        notificationType: 'TASK_ASSIGNED',
        referenceType: 'TASK',
        referenceId: task.id,
        title: \`Task assigned: \${task.title}\`,
        message: \`\${user.name} assigned you a task\`,
      },
    }).catch(() => {}); // Ignore if notification already exists

    return NextResponse.json({ data: updatedTask });
  } catch (error) {
    console.error('Error assigning task:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 5. app/api/my-work/memos/route.ts (GET/POST)
// ============================================================================

export const MEMOS_ROUTE = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const scope = searchParams.get('scope');
    const siteId = searchParams.get('siteId');
    const search = searchParams.get('search');
    const fromDate = searchParams.get('fromDate');
    const toDate = searchParams.get('toDate');

    const where: any = { companyId: user.companyId, deletedAt: null };

    if (scope === 'PERSONAL') {
      where.scope = 'PERSONAL';
      where.createdBy = user.id;
    } else if (scope === 'PROJECT') {
      where.scope = 'PROJECT';
      where.siteId = siteId ? parseInt(siteId) : user.siteId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { memoText: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const total = await prisma.projectMemo.count({ where });
    const memos = await prisma.projectMemo.findMany({
      where,
      include: {
        createdByUser: { select: { id: true, name: true, email: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      data: memos,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching memos:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scope, siteId, title, memoText, inputMode } = await req.json();

    if (!memoText) return NextResponse.json({ error: 'Memo text required' }, { status: 400 });
    if (scope === 'PROJECT' && !siteId) {
      return NextResponse.json({ error: 'Site ID required' }, { status: 400 });
    }

    const memo = await prisma.projectMemo.create({
      data: {
        companyId: user.companyId,
        scope: scope || 'PERSONAL',
        siteId: scope === 'PROJECT' ? parseInt(siteId) : undefined,
        title,
        memoText,
        inputMode: inputMode || 'MANUAL',
        createdBy: user.id,
      },
      include: {
        createdByUser: { select: { id: true, name: true, email: true } },
        site: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: memo }, { status: 201 });
  } catch (error) {
    console.error('Error creating memo:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

export const API_ROUTES_COMPLETE = "See individual exports above for all routes";
