import { z } from 'zod';

export const createExpenseSchema = {
  body: z.object({
    type: z.enum(['expense', 'income']).default('expense'),
    amountMinor: z.coerce.number().int().positive('Amount must be greater than 0'),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    category: z.string().trim().min(1, 'Category is required').max(60),
    description: z.string().trim().max(300).optional().default(''),
    occurredAt: z.string().datetime().optional(),
    paymentMethod: z.string().trim().max(40).optional().default('UPI'),
  }),
};

export const upsertBudgetSchema = {
  body: z.object({
    category: z.string().trim().min(1).max(60),
    limitMinor: z.coerce.number().int().positive(),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/)
      .optional(),
    month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
    alertThresholdPct: z.coerce.number().int().min(10).max(100).optional().default(80),
  }),
};
