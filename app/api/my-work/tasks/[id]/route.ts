import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const task = await prisma.projectTask.findUnique({
      where: { id: parseInt(id) },
    });

    if (!task || task.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json({ error: 'Failed to fetch task' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    // Check if this is a status update request
    const url = new URL(request.url);
    const isStatusUpdate = url.pathname.endsWith('/status');

    const body = await request.json();
    
    const task = await prisma.projectTask.findUnique({
      where: { id: parseInt(id) },
    });

    if (!task || task.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    if (isStatusUpdate) {
      // Status update endpoint
      const { status } = body;
      if (!status) {
        return NextResponse.json({ error: 'Status is required' }, { status: 400 });
      }

      const updateData: any = { status };
      if (status === 'COMPLETED') {
        updateData.completedAt = new Date();
        updateData.completedBy = user.id;
      } else {
        updateData.completedAt = null;
        updateData.completedBy = null;
      }

      const updated = await prisma.projectTask.update({
        where: { id: parseInt(id) },
        data: updateData,
      });

      return NextResponse.json(updated);
    }

    // Regular update
    const { title, description, priority, status, dueDate, siteId } = body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (priority !== undefined) updateData.priority = priority;
    if (status !== undefined) {
      updateData.status = status;
      if (status === 'COMPLETED') {
        updateData.completedAt = new Date();
        updateData.completedBy = user.id;
      }
    }
    if (dueDate !== undefined) updateData.dueAt = new Date(dueDate);
    if (siteId !== undefined) updateData.siteId = siteId ? parseInt(siteId) : null;

    const updated = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    const task = await prisma.projectTask.findUnique({
      where: { id: parseInt(id) },
    });

    if (!task || task.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const updateData: any = { status };
    if (status === 'COMPLETED') {
      updateData.completedAt = new Date();
      updateData.completedBy = user.id;
    } else {
      updateData.completedAt = null;
      updateData.completedBy = null;
    }

    const updated = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating task status:', error);
    return NextResponse.json({ error: 'Failed to update task status' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const task = await prisma.projectTask.findUnique({
      where: { id: parseInt(id) },
    });

    if (!task || task.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
