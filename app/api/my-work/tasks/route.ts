import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const view = url.searchParams.get('view') || 'MY';
    const sortBy = url.searchParams.get('sortBy') || 'dueAt';
    const sortOrder = url.searchParams.get('sortOrder') || 'asc';

    const skip = (page - 1) * limit;
    const now = new Date();
    
    const where: any = {
      companyId: user.companyId,
      createdBy: user.id,
      itemType: 'TASK',
      deletedAt: null,
    };

    if (view === 'MY') {
      where.assignedTo = user.id;
    } else if (view === 'COMPLETED') {
      where.status = 'COMPLETED';
    } else if (view === 'OVERDUE') {
      where.dueAt = { lt: now };
      where.status = { not: 'COMPLETED' };
    }
    // 'ALL' doesn't add any filters

    const [tasks, total] = await Promise.all([
      prisma.projectTask.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.projectTask.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: tasks,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, priority = 'MEDIUM', dueAt, accountId, scope = 'PROJECT', siteId } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const task = await prisma.projectTask.create({
      data: {
        companyId: user.companyId,
        createdBy: user.id,
        assignedTo: user.id, // Auto-assign to creator
        title,
        description,
        priority,
        dueAt: dueAt ? new Date(dueAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        itemType: 'TASK',
        status: 'OPEN',
        // accountId temporarily removed - add after running SQL migration
        // accountId: accountId || undefined,
        scope,
        siteId: siteId ? parseInt(siteId) : undefined,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
