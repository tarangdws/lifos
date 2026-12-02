import { z } from 'zod';

export const updateWidgetsSchema = {
  body: z.object({
    widgets: z
      .array(
        z.object({
          widgetKey: z.enum(['briefing', 'tasks', 'events', 'expenses', 'notes', 'quick_actions']),
          order: z.number().int().min(0),
          isVisible: z.boolean(),
          size: z.enum(['sm', 'md', 'lg']).optional(),
        })
      )
      .min(1),
  }),
};
