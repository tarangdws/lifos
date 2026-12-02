import { ApiError } from '../../utils/ApiError.js';
import { taskRepo } from './task.repo.js';

export const taskService = {
  async list(userId, query = {}) {
    const filter = {};
    if (query.status) filter.status = query.status;
    if (query.priority) filter.priority = query.priority;
    return taskRepo.findAllByUser(userId, filter);
  },

  async create(userId, payload) {
    const data = {
      ...payload,
      userId,
      dueAt: payload.dueAt ? new Date(payload.dueAt) : null,
    };
    return taskRepo.create(data);
  },

  async update(userId, id, payload) {
    const update = { ...payload };
    if (payload.dueAt !== undefined) {
      update.dueAt = payload.dueAt ? new Date(payload.dueAt) : null;
    }
    const task = await taskRepo.updateByIdAndUser(id, userId, update);
    if (!task) throw new ApiError(404, 'Task not found', 'NOT_FOUND');
    return task;
  },

  async remove(userId, id) {
    const deleted = await taskRepo.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Task not found', 'NOT_FOUND');
    return deleted;
  },
};
