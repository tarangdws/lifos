import { z } from 'zod';

export const createHabitSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Habit title is required').max(120),
    frequency: z.enum(['daily', 'weekly']).optional().default('daily'),
    targetCount: z.number().int().min(1).max(20).optional().default(1),
  }),
};

export const checkInHabitSchema = {
  body: z.object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
      .optional(),
  }),
};
