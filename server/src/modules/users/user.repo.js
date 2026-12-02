import { User } from './user.model.js';

export const userRepo = {
  updateById(userId, update) {
    return User.findOneAndUpdate(
      { _id: userId, deletedAt: null },
      { $set: update },
      { new: true, runValidators: true }
    );
  },
};
