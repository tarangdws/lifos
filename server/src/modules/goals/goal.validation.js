import { z } from 'zod';

export const createGoalSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Goal title is required').max(160),
    category: z.enum(['personal', 'finance', 'career', 'health', 'learning']).optional().default('personal'),
    targetValue: z.coerce.number().positive(),
    currentValue: z.coerce.number().min(0).optional().default(0),
    unit: z.string().trim().max(20).optional().default('%'),
    targetDate: z.string().datetime().nullable().optional(),
  }),
};

export const updateGoalSchema = {
  body: z.object({
    title: z.string().trim().min(1).max(160).optional(),
    category: z.enum(['personal', 'finance', 'career', 'health', 'learning']).optional(),
    targetValue: z.coerce.number().positive().optional(),
    currentValue: z.coerce.number().min(0).optional(),
    unit: z.string().trim().max(20).optional(),
    targetDate: z.string().datetime().nullable().optional(),
    status: z.enum(['active', 'completed', 'paused']).optional(),
  }),
};
