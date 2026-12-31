import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface TaskFilters {
  view?: 'MY' | 'ASSIGNED' | 'ALL';
  page?: number;
  limit?: number;
  status?: string;
  priority?: string;
}

interface TaskCreateBody {
  title: string;
  description?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  dueDate?: string;
  assigneeId?: string;
  tags?: string[];
}

/**
 * GET /api/my-work/tasks
 * Retrieve tasks with filtering (MY, ASSIGNED, ALL views)
 * Query params: view (MY|ASSIGNED|ALL), page, limit, status, priority
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const view = (url.searchParams.get('view') as 'MY' | 'ASSIGNED' | 'ALL') || 'MY';
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const limit = parseInt(url.searchParams.get('limit') || '20', 10);
    const status = url.searchParams.get('status');
    const priority = url.searchParams.get('priority');

    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }

    const skip = (page - 1) * limit;
    const where: any = { companyId: user.companyId };

    if (view === 'MY') {
      where.createdById = user.id;
    } else if (view === 'ASSIGNED') {
      where.assigneeId = user.id;
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          createdBy: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.task.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: tasks,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('GET /api/my-work/tasks:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/my-work/tasks
 * Create a new task
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: TaskCreateBody = await request.json();

    if (!body.title || body.title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    if (body.title.length > 255) {
      return NextResponse.json(
        { error: 'Title must be less than 255 characters' },
        { status: 400 }
      );
    }

    if (body.assigneeId) {
      const assignee = await prisma.user.findFirst({
        where: { id: body.assigneeId, companyId: user.companyId },
      });

      if (!assignee) {
        return NextResponse.json(
          { error: 'Assignee not found in your company' },
          { status: 404 }
        );
      }
    }

    const task = await prisma.task.create({
      data: {
        title: body.title.trim(),
        description: body.description || null,
        priority: body.priority || 'MEDIUM',
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        assigneeId: body.assigneeId || null,
        createdById: user.id,
        companyId: user.companyId,
        status: 'OPEN',
        tags: body.tags || [],
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: task }, { status: 201 });
  } catch (error) {
    console.error('POST /api/my-work/tasks:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
