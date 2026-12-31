/**
 * MY WORK MODULE - REMAINING API ROUTES
 * 
 * This file contains the remaining API endpoint implementations:
 * - Reminders (GET, POST, complete, snooze)
 * - Dashboard (weekly summary)
 * - Notifications (list, mark read)
 */

// ============================================================================
// 6. app/api/my-work/reminders/route.ts (GET/POST)
// ============================================================================

export const REMINDERS_ROUTE = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * GET /api/my-work/reminders
 * Returns reminders in sections: upcoming, due_today, overdue
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = {
      companyId: user.companyId,
      itemType: 'REMINDER',
      deletedAt: null,
      status: { not: 'CANCELLED' },
      OR: [
        { createdBy: user.id },
        { assignedTo: user.id },
      ],
    };

    // Get all sections
    const upcoming = await prisma.projectTask.findMany({
      where: {
        ...where,
        reminderAt: { gte: tomorrow },
        status: { not: 'COMPLETED' },
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { reminderAt: 'asc' },
      take: 10,
    });

    const dueToday = await prisma.projectTask.findMany({
      where: {
        ...where,
        reminderAt: { gte: today, lt: tomorrow },
        status: { not: 'COMPLETED' },
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { reminderAt: 'asc' },
    });

    const overdue = await prisma.projectTask.findMany({
      where: {
        ...where,
        reminderAt: { lt: today },
        status: { not: 'COMPLETED' },
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { reminderAt: 'desc' },
    });

    return NextResponse.json({
      data: { upcoming, dueToday, overdue },
    });
  } catch (error) {
    console.error('Error fetching reminders:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/my-work/reminders
 * Create a new reminder (which is a TASK with itemType=REMINDER)
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scope, siteId, title, description, dueAt, reminderAt, priority } = await req.json();

    if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });
    if (!dueAt) return NextResponse.json({ error: 'Due date required' }, { status: 400 });
    if (!reminderAt) return NextResponse.json({ error: 'Reminder time required' }, { status: 400 });

    const reminder = await prisma.projectTask.create({
      data: {
        companyId: user.companyId,
        scope: scope || 'PERSONAL',
        siteId: scope === 'PROJECT' ? parseInt(siteId || '0') : undefined,
        title,
        description,
        itemType: 'REMINDER',
        priority: priority || 'NORMAL',
        dueAt: new Date(dueAt),
        reminderAt: new Date(reminderAt),
        assignedTo: user.id,
        createdBy: user.id,
        status: 'OPEN',
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: reminder }, { status: 201 });
  } catch (error) {
    console.error('Error creating reminder:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 7. app/api/my-work/reminders/[id]/complete/route.ts
// ============================================================================

export const REMINDER_COMPLETE = `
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
    const reminder = await prisma.projectTask.findFirst({
      where: {
        id: parseInt(id),
        companyId: user.companyId,
        itemType: 'REMINDER',
        deletedAt: null,
      },
    });

    if (!reminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });
    }

    if (reminder.assignedTo !== user.id && user.role !== 'OWNER' && user.role !== 'SITE_MANAGER') {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    const updated = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        completedBy: user.id,
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
      },
    });

    // Clear notifications for this reminder
    await prisma.appNotification.deleteMany({
      where: {
        referenceType: 'REMINDER',
        referenceId: parseInt(id),
      },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Error completing reminder:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 8. app/api/my-work/reminders/[id]/snooze/route.ts
// ============================================================================

export const REMINDER_SNOOZE = `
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
    const { reminderAt } = await req.json();

    if (!reminderAt) {
      return NextResponse.json({ error: 'New reminder time required' }, { status: 400 });
    }

    const reminder = await prisma.projectTask.findFirst({
      where: {
        id: parseInt(id),
        companyId: user.companyId,
        itemType: 'REMINDER',
        deletedAt: null,
      },
    });

    if (!reminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });
    }

    if (reminder.assignedTo !== user.id && user.role !== 'OWNER' && user.role !== 'SITE_MANAGER') {
      return NextResponse.json({ error: 'Permission denied' }, { status: 403 });
    }

    // Log snooze event
    await prisma.taskReminderEvent.create({
      data: {
        companyId: user.companyId,
        taskId: parseInt(id),
        scheduledAt: new Date(reminderAt),
        eventType: 'SNOOZED',
        createdBy: user.id,
      },
    });

    const updated = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: { reminderAt: new Date(reminderAt) },
      include: {
        createdByUser: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Error snoozing reminder:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 9. app/api/my-work/dashboard/weekly/route.ts
// ============================================================================

export const DASHBOARD_WEEKLY = `
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

/**
 * GET /api/my-work/dashboard/weekly
 * Returns weekly summary: tasks count, today's tasks, upcoming reminders, recent notes
 * Query: week_start (YYYY-MM-DD), scope, siteId
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let weekStart = searchParams.get('week_start');
    const scope = searchParams.get('scope');
    const siteId = searchParams.get('siteId');

    // Default to current week (Monday)
    if (!weekStart) {
      const now = new Date();
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      weekStart = new Date(now.setDate(diff)).toISOString().split('T')[0];
    }

    const start = new Date(weekStart);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    const where: any = {
      companyId: user.companyId,
      deletedAt: null,
      OR: [
        { createdBy: user.id },
        { assignedTo: user.id },
      ],
    };

    if (scope) where.scope = scope;
    if (siteId) {
      where.siteId = parseInt(siteId);
    } else if (user.siteId) {
      where.siteId = user.siteId;
    }

    // Get summary counts
    const total = await prisma.projectTask.count({
      where: { ...where, itemType: 'TASK', dueAt: { gte: start, lt: end } },
    });

    const completed = await prisma.projectTask.count({
      where: {
        ...where,
        itemType: 'TASK',
        status: 'COMPLETED',
        dueAt: { gte: start, lt: end },
      },
    });

    const pending = await prisma.projectTask.count({
      where: {
        ...where,
        itemType: 'TASK',
        status: { not: 'COMPLETED' },
        dueAt: { gte: start, lt: end },
      },
    });

    const overdue = await prisma.projectTask.count({
      where: {
        ...where,
        itemType: 'TASK',
        status: { in: ['OPEN', 'IN_PROGRESS'] },
        dueAt: { lt: new Date() },
      },
    });

    // Today's tasks
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);

    const todayTasks = await prisma.projectTask.findMany({
      where: {
        ...where,
        itemType: 'TASK',
        dueAt: { gte: today, lt: tomorrow },
        status: { not: 'COMPLETED' },
      },
      include: {
        assignedToUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { dueAt: 'asc' },
      take: 10,
    });

    // Upcoming reminders (next 7 days)
    const upcomingReminders = await prisma.projectTask.findMany({
      where: {
        ...where,
        itemType: 'REMINDER',
        status: { not: 'COMPLETED' },
        reminderAt: { gte: new Date(), lte: end },
      },
      include: {
        createdByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { reminderAt: 'asc' },
      take: 5,
    });

    // Recent notes
    const recentNotes = await prisma.projectMemo.findMany({
      where: { ...where, deletedAt: null },
      include: {
        createdByUser: { select: { id: true, name: true } },
        site: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return NextResponse.json({
      data: {
        weekStart: weekStart,
        weekEnd: new Date(end.getTime() - 1000).toISOString().split('T')[0],
        summary: { total, completed, pending, overdue },
        todayTasks,
        upcomingReminders,
        recentNotes,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 10. app/api/notifications/route.ts (GET notifications)
// ============================================================================

export const NOTIFICATIONS_GET = `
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
    const unreadOnly = searchParams.get('unread') === 'true';

    const where: any = {
      companyId: user.companyId,
      userId: user.id,
    };

    if (unreadOnly) {
      where.isRead = false;
    }

    const total = await prisma.appNotification.count({ where });
    const notifications = await prisma.appNotification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const unreadCount = await prisma.appNotification.count({
      where: { companyId: user.companyId, userId: user.id, isRead: false },
    });

    return NextResponse.json({
      data: notifications,
      unreadCount,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// ============================================================================
// 11. app/api/notifications/[id]/read/route.ts (PATCH mark as read)
// ============================================================================

export const NOTIFICATION_READ = `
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
    const notification = await prisma.appNotification.findFirst({
      where: {
        id: parseInt(id),
        companyId: user.companyId,
        userId: user.id,
      },
    });

    if (!notification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    const updated = await prisma.appNotification.update({
      where: { id: parseInt(id) },
      data: { isRead: true, readAt: new Date() },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

export const API_ROUTES_REMAINING = "See individual exports above for remaining routes";
