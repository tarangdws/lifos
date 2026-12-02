import { z } from 'zod';

export const aiPromptSchema = {
  body: z.object({
    prompt: z.string().trim().min(1, 'Prompt is required').max(15000),
    tone: z.string().trim().max(40).optional(),
  }),
};
