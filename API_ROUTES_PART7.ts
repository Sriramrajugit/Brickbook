import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

interface ReminderSnoozeBody {
  snoozeMinutes: number;
}

/**
 * PATCH /api/my-work/reminders/[id]/snooze
 * Snooze a reminder for specified minutes
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: ReminderSnoozeBody = await request.json();

    if (!body.snoozeMinutes || body.snoozeMinutes < 1 || body.snoozeMinutes > 1440) {
      return NextResponse.json(
        { error: 'Snooze minutes must be between 1 and 1440' },
        { status: 400 }
      );
    }

    const reminder = await prisma.reminder.findUnique({
      where: { id: params.id },
    });

    if (!reminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });
    }

    if (reminder.userId !== user.id || reminder.companyId !== user.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const newReminderTime = new Date(Date.now() + body.snoozeMinutes * 60000);

    const updated = await prisma.reminder.update({
      where: { id: params.id },
      data: {
        reminderTime: newReminderTime,
        status: 'ACTIVE',
      },
      include: {
        relatedTask: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error('PATCH /api/my-work/reminders/[id]/snooze:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
