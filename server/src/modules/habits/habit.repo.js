import { Habit } from './habit.model.js';

export const habitRepo = {
  findActiveByUser(userId) {
    return Habit.find({ userId, isArchived: false }).sort({ createdAt: -1 }).lean();
  },

  countActiveByUser(userId) {
    return Habit.countDocuments({ userId, isArchived: false });
  },

  findByIdAndUser(id, userId) {
    return Habit.findOne({ _id: id, userId });
  },

  create(data) {
    return Habit.create(data);
  },

  deleteByIdAndUser(id, userId) {
    return Habit.findOneAndDelete({ _id: id, userId }).lean();
  },
};
