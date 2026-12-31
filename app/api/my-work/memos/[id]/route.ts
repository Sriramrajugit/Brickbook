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
    const memo = await prisma.projectMemo.findUnique({
      where: { id: parseInt(id) },
    });

    if (!memo || memo.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Memo not found' }, { status: 404 });
    }

    return NextResponse.json({ data: memo });
  } catch (error) {
    console.error('Error fetching memo:', error);
    return NextResponse.json({ error: 'Failed to fetch memo' }, { status: 500 });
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
    const body = await request.json();
    const { title, memoText, scope, siteId, tags } = body;

    const memo = await prisma.projectMemo.findUnique({
      where: { id: parseInt(id) },
    });

    if (!memo || memo.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Memo not found' }, { status: 404 });
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (memoText !== undefined) updateData.memoText = memoText;
    if (scope !== undefined) updateData.scope = scope;
    if (siteId !== undefined) updateData.siteId = siteId ? parseInt(siteId) : null;
    if (tags !== undefined) updateData.tags = tags;

    const updated = await prisma.projectMemo.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('Error updating memo:', error);
    return NextResponse.json({ error: 'Failed to update memo' }, { status: 500 });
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
    const memo = await prisma.projectMemo.findUnique({
      where: { id: parseInt(id) },
    });

    if (!memo || memo.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Memo not found' }, { status: 404 });
    }

    await prisma.projectMemo.update({
      where: { id: parseInt(id) },
      data: { deletedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting memo:', error);
    return NextResponse.json({ error: 'Failed to delete memo' }, { status: 500 });
  }
}
