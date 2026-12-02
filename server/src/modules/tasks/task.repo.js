import { Task } from './task.model.js';

export const taskRepo = {
  findAllByUser(userId, filter = {}) {
    return Task.find({ userId, ...filter }).sort({ order: 1, createdAt: -1 }).lean();
  },

  findByIdAndUser(id, userId) {
    return Task.findOne({ _id: id, userId });
  },

  create(data) {
    return Task.create(data);
  },

  updateByIdAndUser(id, userId, update) {
    return Task.findOneAndUpdate(
      { _id: id, userId },
      { $set: update, $inc: { version: 1 } },
      { new: true, runValidators: true }
    ).lean();
  },

  deleteByIdAndUser(id, userId) {
    return Task.findOneAndDelete({ _id: id, userId }).lean();
  },
};
