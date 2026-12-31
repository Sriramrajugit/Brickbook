import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface TaskStatusUpdateBody {
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

/**
 * PATCH /api/my-work/tasks/[id]/status
 * Update task status (only creator or assignee can update)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: TaskStatusUpdateBody = await request.json();

    if (!body.status || !['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(body.status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const task = await prisma.task.findUnique({
      where: { id: params.id },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    if (task.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (task.createdById !== user.id && task.assigneeId !== user.id) {
      return NextResponse.json(
        { error: 'Only creator or assignee can update status' },
        { status: 403 }
      );
    }

    const updated = await prisma.task.update({
      where: { id: params.id },
      data: {
        status: body.status,
        completedAt: body.status === 'COMPLETED' ? new Date() : null,
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('PATCH /api/my-work/tasks/[id]/status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
