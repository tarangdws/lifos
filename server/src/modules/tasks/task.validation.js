import { z } from 'zod';

export const createTaskSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Task title is required').max(200),
    description: z.string().trim().max(5000).optional().default(''),
    status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().default('medium'),
    dueAt: z.string().datetime().nullable().optional(),
    tags: z.array(z.string().trim().max(30)).optional().default([]),
    order: z.number().int().optional().default(0),
    clientMutationId: z.string().optional(),
  }),
};

export const updateTaskSchema = {
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    dueAt: z.string().datetime().nullable().optional(),
    tags: z.array(z.string().trim().max(30)).optional(),
    order: z.number().int().optional(),
  }),
};
