import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface DashboardMetrics {
  tasksCreated: number;
  tasksAssigned: number;
  tasksCompleted: number;
  activeTasks: number;
  overdueTasks: number;
  activeReminders: number;
}

/**
 * GET /api/my-work/dashboard/weekly
 * Retrieve weekly dashboard data with metrics
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      tasksCreated,
      tasksAssigned,
      tasksCompleted,
      activeTasks,
      overdueTasks,
      activeReminders,
    ] = await Promise.all([
      prisma.task.count({
        where: {
          companyId: user.companyId,
          createdById: user.id,
          createdAt: { gte: weekAgo },
        },
      }),
      prisma.task.count({
        where: {
          companyId: user.companyId,
          assigneeId: user.id,
          createdAt: { gte: weekAgo },
        },
      }),
      prisma.task.count({
        where: {
          companyId: user.companyId,
          status: 'COMPLETED',
          completedAt: { gte: weekAgo },
        },
      }),
      prisma.task.count({
        where: {
          companyId: user.companyId,
          assigneeId: user.id,
          status: { in: ['OPEN', 'IN_PROGRESS'] },
        },
      }),
      prisma.task.count({
        where: {
          companyId: user.companyId,
          assigneeId: user.id,
          status: { in: ['OPEN', 'IN_PROGRESS'] },
          dueDate: { lt: now },
        },
      }),
      prisma.reminder.count({
        where: {
          companyId: user.companyId,
          userId: user.id,
          status: 'ACTIVE',
        },
      }),
    ]);

    const metrics: DashboardMetrics = {
      tasksCreated,
      tasksAssigned,
      tasksCompleted,
      activeTasks,
      overdueTasks,
      activeReminders,
    };

    const recentTasks = await prisma.task.findMany({
      where: {
        companyId: user.companyId,
        assigneeId: user.id,
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return NextResponse.json({
      data: {
        metrics,
        recentTasks,
      },
    });
  } catch (error) {
    console.error('GET /api/my-work/dashboard/weekly:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
