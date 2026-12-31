// MEMOS API ROUTE - GET/POST memos list
// File: app/api/my-work/memos/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface MemoCreateBody {
  title: string;
  content?: string;
  category?: string;
}

interface MemoFilters {
  page?: number;
  limit?: number;
  category?: string;
}

/**
 * GET /api/my-work/memos
 * Retrieve memos for current user
 * Query params: page, limit, category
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
    const category = url.searchParams.get('category');

    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters' },
        { status: 400 }
      );
    }

    const skip = (page - 1) * limit;
    const where: any = { companyId: user.companyId, createdById: user.id };

    if (category) where.category = category;

    const [memos, total] = await Promise.all([
      prisma.memo.findMany({
        where,
        include: {
          createdBy: { select: { id: true, name: true } },
          updatedBy: { select: { id: true, name: true } },
        },
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.memo.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: memos,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('GET /api/my-work/memos:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/my-work/memos
 * Create a new memo
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: MemoCreateBody = await request.json();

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

    const memo = await prisma.memo.create({
      data: {
        title: body.title.trim(),
        content: body.content || null,
        category: body.category || null,
        createdById: user.id,
        companyId: user.companyId,
      },
      include: {
        createdBy: { select: { id: true, name: true } },
        updatedBy: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ data: memo }, { status: 201 });
  } catch (error) {
    console.error('POST /api/my-work/memos:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
