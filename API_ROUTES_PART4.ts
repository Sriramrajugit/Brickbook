import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface TaskAssignBody {
  assigneeId: string;
}

/**
 * PATCH /api/my-work/tasks/[id]/assign
 * Reassign task (only OWNER/SITE_MANAGER can reassign)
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

    if (!['OWNER', 'SITE_MANAGER'].includes(user.role)) {
      return NextResponse.json(
        { error: 'Only managers can reassign tasks' },
        { status: 403 }
      );
    }

    const body: TaskAssignBody = await request.json();

    if (!body.assigneeId || body.assigneeId.trim().length === 0) {
      return NextResponse.json(
        { error: 'Assignee ID is required' },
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

    const assignee = await prisma.user.findFirst({
      where: { id: body.assigneeId, companyId: user.companyId },
    });

    if (!assignee) {
      return NextResponse.json(
        { error: 'Assignee not found in your company' },
        { status: 404 }
      );
    }

    const updated = await prisma.task.update({
      where: { id: params.id },
      data: {
        assigneeId: body.assigneeId,
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('PATCH /api/my-work/tasks/[id]/assign:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
