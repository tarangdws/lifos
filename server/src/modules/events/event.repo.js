import { Event } from './event.model.js';

export const eventRepo = {
  findRangeByUser(userId, from, to) {
    const filter = { userId };
    if (from || to) {
      filter.startAt = {};
      if (from) filter.startAt.$gte = new Date(from);
      if (to) filter.startAt.$lte = new Date(to);
    }
    return Event.find(filter).sort({ startAt: 1 }).lean();
  },

  create(data) {
    return Event.create(data);
  },

  updateByIdAndUser(id, userId, update) {
    return Event.findOneAndUpdate(
      { _id: id, userId },
      { $set: update },
      { new: true, runValidators: true }
    ).lean();
  },

  deleteByIdAndUser(id, userId) {
    return Event.findOneAndDelete({ _id: id, userId }).lean();
  },
};
