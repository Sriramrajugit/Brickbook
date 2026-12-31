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
    const body = await request.json();
    const { snoozeDuration } = body;

    if (!snoozeDuration) {
      return NextResponse.json(
        { error: 'Snooze duration required' },
        { status: 400 }
      );
    }

    const reminder = await prisma.projectTask.findUnique({
      where: { id: parseInt(id) },
    });

    if (!reminder || reminder.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });
    }

    const newReminderAt = new Date(
      (reminder.reminderAt || new Date()).getTime() + snoozeDuration * 60 * 1000
    );

    const updated = await prisma.projectTask.update({
      where: { id: parseInt(id) },
      data: { reminderAt: newReminderAt },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error snoozing reminder:', error);
    return NextResponse.json({ error: 'Failed to snooze reminder' }, { status: 500 });
  }
}
