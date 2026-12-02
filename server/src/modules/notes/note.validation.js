import { z } from 'zod';

export const createNoteSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Note title is required').max(200),
    content: z.string().max(50000).optional().default(''),
    folder: z.string().trim().max(50).optional().default('General'),
    tags: z.array(z.string().trim().max(30)).optional().default([]),
    isPinned: z.boolean().optional().default(false),
    clientMutationId: z.string().optional(),
  }),
};

export const updateNoteSchema = {
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    content: z.string().max(50000).optional(),
    folder: z.string().trim().max(50).optional(),
    tags: z.array(z.string().trim().max(30)).optional(),
    isPinned: z.boolean().optional(),
    isArchived: z.boolean().optional(),
  }),
};
