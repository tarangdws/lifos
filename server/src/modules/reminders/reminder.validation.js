import { z } from 'zod';

export const createReminderSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Reminder title is required').max(200),
    remindAt: z.string().datetime({ message: 'Valid ISO datetime is required' }),
    targetType: z.enum(['task', 'event', 'standalone']).optional().default('standalone'),
    targetId: z.string().nullable().optional(),
  }),
};
