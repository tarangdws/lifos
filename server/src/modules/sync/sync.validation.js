import { z } from 'zod';

export const syncPushSchema = {
  body: z.object({
    mutations: z
      .array(
        z.object({
          clientMutationId: z.string().min(6),
          entity: z.enum(['task', 'note']),
          action: z.enum(['create', 'update']),
          recordId: z.string().optional(),
          baseVersion: z.number().int().optional(),
          payload: z.record(z.any()),
        })
      )
      .min(1)
      .max(100),
  }),
};
