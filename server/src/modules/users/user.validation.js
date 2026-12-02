import { z } from 'zod';

export const updateProfileSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    avatarUrl: z.string().url().nullable().optional(),
  }),
};

export const updatePreferencesSchema = {
  body: z.object({
    theme: z.enum(['light', 'dark']).optional(),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, 'Currency must be a 3-letter ISO code (e.g. INR, USD)')
      .optional(),
    timezone: z.string().trim().min(2).max(64).optional(),
    language: z.string().trim().min(2).max(10).optional(),
  }),
};
