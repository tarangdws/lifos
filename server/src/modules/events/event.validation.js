import { z } from 'zod';

export const createEventSchema = {
  body: z.object({
    title: z.string().trim().min(1, 'Event title is required').max(200),
    description: z.string().trim().max(2000).optional().default(''),
    startAt: z.string().datetime({ message: 'Valid startAt ISO datetime is required' }),
    endAt: z.string().datetime({ message: 'Valid endAt ISO datetime is required' }),
    allDay: z.boolean().optional().default(false),
    color: z.string().trim().max(20).optional().default('#f59e0b'),
    location: z.string().trim().max(200).optional().default(''),
  }),
};

export const updateEventSchema = {
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(2000).optional(),
    startAt: z.string().datetime().optional(),
    endAt: z.string().datetime().optional(),
    allDay: z.boolean().optional(),
    color: z.string().trim().max(20).optional(),
    location: z.string().trim().max(200).optional(),
  }),
};
