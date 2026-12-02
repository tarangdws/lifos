import mongoose from 'mongoose';
import { dashboardRepo } from '../dashboard/dashboard.repo.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const searchService = {
  async search(userId, { q, types, limit = 5 }) {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const regex = new RegExp(escapeRegex(q), 'i');

    const requestedTypes = types
      ? types.split(',').map((t) => t.trim().toLowerCase())
      : ['tasks', 'notes', 'events', 'files'];

    const [tasks, notes, events, files] = await Promise.all([
      requestedTypes.includes('tasks')
        ? dashboardRepo.safeQueryCollection(
            'tasks',
            { userId: userObjectId, $or: [{ title: regex }, { description: regex }] },
            { sort: { updatedAt: -1 }, limit }
          )
        : [],
      requestedTypes.includes('notes')
        ? dashboardRepo.safeQueryCollection(
            'notes',
            { userId: userObjectId, $or: [{ title: regex }, { content: regex }] },
            { sort: { updatedAt: -1 }, limit }
          )
        : [],
      requestedTypes.includes('events')
        ? dashboardRepo.safeQueryCollection(
            'events',
            { userId: userObjectId, $or: [{ title: regex }, { description: regex }] },
            { sort: { startAt: -1 }, limit }
          )
        : [],
      requestedTypes.includes('files')
        ? dashboardRepo.safeQueryCollection(
            'files',
            { userId: userObjectId, originalName: regex },
            { sort: { createdAt: -1 }, limit }
          )
        : [],
    ]);

    return {
      query: q,
      results: { tasks, notes, events, files },
      totalCount: tasks.length + notes.length + events.length + files.length,
    };
  },
};
