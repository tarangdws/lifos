import { z } from 'zod';

export const globalSearchSchema = {
  query: z.object({
    q: z.string().trim().min(1, 'Search query is required').max(100),
    types: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(20).default(5),
  }),
};
