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
    const scope = url.searchParams.get('scope') || 'PERSONAL';
    const sortBy = url.searchParams.get('sortBy') || 'createdAt';
    const sortOrder = url.searchParams.get('sortOrder') || 'desc';

    const skip = (page - 1) * limit;

    const where: any = {
      companyId: user.companyId,
      createdBy: user.id,
      scope,
      deletedAt: null,
    };

    const [memos, total] = await Promise.all([
      prisma.projectMemo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.projectMemo.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: memos,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error('Error fetching memos:', error);
    return NextResponse.json({ error: 'Failed to fetch memos' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, memoText, scope = 'PERSONAL', siteId, tags } = body;

    if (!memoText) {
      return NextResponse.json({ error: 'Memo text is required' }, { status: 400 });
    }

    const memo = await prisma.projectMemo.create({
      data: {
        companyId: user.companyId,
        createdBy: user.id,
        title: title || undefined,
        memoText,
        scope,
        siteId: siteId ? parseInt(siteId) : undefined,
      },
    });

    return NextResponse.json(memo, { status: 201 });
  } catch (error) {
    console.error('Error creating memo:', error);
    return NextResponse.json({ error: 'Failed to create memo' }, { status: 500 });
  }
}
