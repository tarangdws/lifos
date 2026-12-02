import { Note } from '../notes/note.model.js';
import { Task } from '../tasks/task.model.js';

const MODEL_MAP = {
  task: Task,
  note: Note,
};

export const syncService = {
  async pushMutations(userId, mutations) {
    const results = [];

    for (const mut of mutations) {
      const Model = MODEL_MAP[mut.entity];

      if (mut.action === 'create') {
        const existing = await Model.findOne({ userId, clientMutationId: mut.clientMutationId }).lean();
        if (existing) {
          results.push({ clientMutationId: mut.clientMutationId, status: 'deduplicated', record: existing });
          continue;
        }

        const created = await Model.create({
          ...mut.payload,
          userId,
          clientMutationId: mut.clientMutationId,
        });
        results.push({ clientMutationId: mut.clientMutationId, status: 'applied', record: created.toObject() });
      } else if (mut.action === 'update') {
        const existing = await Model.findOne({ _id: mut.recordId, userId });
        if (!existing) {
          results.push({ clientMutationId: mut.clientMutationId, status: 'not_found' });
          continue;
        }

        if (mut.baseVersion !== undefined && existing.version !== mut.baseVersion) {
          results.push({
            clientMutationId: mut.clientMutationId,
            status: 'conflict',
            serverRecord: existing.toObject(),
          });
          continue;
        }

        Object.assign(existing, mut.payload);
        existing.version += 1;
        await existing.save();
        results.push({ clientMutationId: mut.clientMutationId, status: 'applied', record: existing.toObject() });
      }
    }

    return results;
  },
};
