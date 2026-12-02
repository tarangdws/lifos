import { ApiError } from '../../utils/ApiError.js';
import { eventRepo } from './event.repo.js';

export const eventService = {
  list(userId, query = {}) {
    return eventRepo.findRangeByUser(userId, query.from, query.to);
  },

  create(userId, payload) {
    const startAt = new Date(payload.startAt);
    const endAt = new Date(payload.endAt);
    if (endAt < startAt) {
      throw new ApiError(400, 'End time must be after start time', 'INVALID_DATE_RANGE');
    }
    return eventRepo.create({ ...payload, userId, startAt, endAt });
  },

  async update(userId, id, payload) {
    const update = { ...payload };
    if (payload.startAt) update.startAt = new Date(payload.startAt);
    if (payload.endAt) update.endAt = new Date(payload.endAt);
    const event = await eventRepo.updateByIdAndUser(id, userId, update);
    if (!event) throw new ApiError(404, 'Event not found', 'NOT_FOUND');
    return event;
  },

  async remove(userId, id) {
    const deleted = await eventRepo.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Event not found', 'NOT_FOUND');
    return deleted;
  },
};
