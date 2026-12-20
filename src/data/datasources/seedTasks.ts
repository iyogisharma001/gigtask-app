import type { Task } from '../../domain/entities/Task';
import { addDays, normalizeDueDateIso } from '../../core/utils/dateUtils';

export function buildSeedTasks(userId: string): Task[] {
  const now = new Date().toISOString();

  return [
    {
      id: `seed-${userId}-1`,
      userId,
      title: 'Peak-hour lunch delivery shift',
      description:
        'Cover Sector 4 & Main Market zone from 12:00 PM to 3:00 PM. Confirm insulated bag and power bank are packed.',
      dueDate: normalizeDueDateIso(addDays(0)),
      priority: 'high',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `seed-${userId}-2`,
      userId,
      title: 'Submit weekly freelance invoice',
      description:
        'Send itemized PDF invoice for the landing page UI fixes and confirm bank transfer details with client.',
      dueDate: normalizeDueDateIso(addDays(1)),
      priority: 'high',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `seed-${userId}-3`,
      userId,
      title: 'Refuel bike & check tire pressure',
      description:
        'Quick maintenance stop before the weekend surge shifts so mileage stays optimal.',
      dueDate: normalizeDueDateIso(addDays(2)),
      priority: 'medium',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `seed-${userId}-4`,
      userId,
      title: 'Log mileage & fuel receipts',
      description:
        'Update expense spreadsheet with this week’s fuel and parking slips for monthly payout tracking.',
      dueDate: normalizeDueDateIso(addDays(4)),
      priority: 'low',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `seed-${userId}-5`,
      userId,
      title: 'Complete morning grocery pickup batch',
      description:
        'Picked up and delivered 3 scheduled orders before 10:00 AM with zero delays.',
      dueDate: normalizeDueDateIso(addDays(-1)),
      priority: 'medium',
      completed: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
