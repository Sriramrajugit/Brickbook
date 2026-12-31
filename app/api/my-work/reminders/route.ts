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
    const view = url.searchParams.get('view') || 'UPCOMING';
    const sortBy = url.searchParams.get('sortBy') || 'reminderAt';
    const sortOrder = url.searchParams.get('sortOrder') || 'asc';

    const skip = (page - 1) * limit;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const baseWhere: any = {
      companyId: user.companyId,
      createdBy: user.id,
      itemType: 'REMINDER',
      reminderAt: { not: null },
      deletedAt: null,
    };

    let where = { ...baseWhere };

    if (view === 'PAST_DUE') {
      where.reminderAt = { lt: today };
      where.status = { not: 'COMPLETED' };
    } else if (view === 'TODAY') {
      where.reminderAt = { gte: today, lt: tomorrow };
    } else if (view === 'UPCOMING') {
      where.reminderAt = { gte: tomorrow };
    }

    const [reminders, total] = await Promise.all([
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
      data: reminders,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('Error fetching reminders:', error);
    return NextResponse.json({ error: 'Failed to fetch reminders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, priority = 'NORMAL', dueDate, reminderAt, siteId } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const reminder = await prisma.projectTask.create({
      data: {
        companyId: user.companyId,
        createdBy: user.id,
        title,
        description,
        priority,
        dueAt: dueDate ? new Date(dueDate) : new Date(),
        reminderAt: reminderAt ? new Date(reminderAt) : new Date(),
        itemType: 'REMINDER',
        status: 'OPEN',
        siteId: siteId ? parseInt(siteId) : undefined,
      },
    });

    return NextResponse.json(reminder, { status: 201 });
  } catch (error) {
    console.error('Error creating reminder:', error);
    return NextResponse.json({ error: 'Failed to create reminder' }, { status: 500 });
  }
}
