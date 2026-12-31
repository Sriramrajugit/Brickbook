import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface ReminderFilters {
  page?: number;
  limit?: number;
  status?: string;
}

interface ReminderCreateBody {
  title: string;
  description?: string;
  reminderTime: string;
  type?: 'ONCE' | 'DAILY' | 'WEEKLY';
  relatedTaskId?: string;
}

/**
 * GET /api/my-work/reminders
 * Retrieve active reminders for current user
 * Query params: page, limit, status
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const limit = parseInt(url.searchParams.get('limit') || '20', 10);
    const status = url.searchParams.get('status');

    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }

    const skip = (page - 1) * limit;
    const where: any = { userId: user.id, companyId: user.companyId };

    if (status) where.status = status;

    const [reminders, total] = await Promise.all([
      prisma.reminder.findMany({
        where,
        include: {
          relatedTask: { select: { id: true, title: true } },
        },
        skip,
        take: limit,
        orderBy: { reminderTime: 'asc' },
      }),
      prisma.reminder.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: reminders,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('GET /api/my-work/reminders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/my-work/reminders
 * Create a new reminder
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: ReminderCreateBody = await request.json();

    if (!body.title || body.title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    if (!body.reminderTime) {
      return NextResponse.json(
        { error: 'Reminder time is required' },
        { status: 400 }
      );
    }

    if (body.relatedTaskId) {
      const task = await prisma.task.findFirst({
        where: { id: body.relatedTaskId, companyId: user.companyId },
      });

      if (!task) {
        return NextResponse.json(
          { error: 'Related task not found in your company' },
          { status: 404 }
        );
      }
    }

    const reminder = await prisma.reminder.create({
      data: {
        title: body.title.trim(),
        description: body.description || null,
        reminderTime: new Date(body.reminderTime),
        type: body.type || 'ONCE',
        userId: user.id,
        companyId: user.companyId,
        status: 'ACTIVE',
        relatedTaskId: body.relatedTaskId || null,
      },
      include: {
        relatedTask: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json({ data: reminder }, { status: 201 });
  } catch (error) {
    console.error('POST /api/my-work/reminders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
