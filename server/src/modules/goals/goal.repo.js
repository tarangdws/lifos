import { Goal } from './goal.model.js';

export const goalRepo = {
  findAllByUser(userId) {
    return Goal.find({ userId }).sort({ status: 1, createdAt: -1 }).lean();
  },

  countActiveByUser(userId) {
    return Goal.countDocuments({ userId, status: 'active' });
  },

  create(data) {
    return Goal.create(data);
  },

  updateByIdAndUser(id, userId, update) {
    return Goal.findOneAndUpdate(
      { _id: id, userId },
      { $set: update },
      { new: true, runValidators: true }
    ).lean();
  },

  deleteByIdAndUser(id, userId) {
    return Goal.findOneAndDelete({ _id: id, userId }).lean();
  },
};
