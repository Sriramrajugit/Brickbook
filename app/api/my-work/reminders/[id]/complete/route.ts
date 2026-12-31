import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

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
    const reminder = await prisma.projectTask.findUnique({
      where: { id: parseInt(id) },
    });

    if (!reminder || reminder.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });
    }

    const updated = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        completedBy: user.id,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error marking reminder complete:', error);
    return NextResponse.json({ error: 'Failed to complete reminder' }, { status: 500 });
  }
}
