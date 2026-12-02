import { ApiError } from '../../utils/ApiError.js';
import { authRepo } from '../auth/auth.repo.js';
import { sanitizeUser } from '../auth/auth.service.js';
import { userRepo } from './user.repo.js';

export const userService = {
  async updateProfile(userId, data) {
    const user = await userRepo.updateById(userId, data);
    if (!user) {
      throw new ApiError(404, 'User not found', 'NOT_FOUND');
    }
    const subscription = await authRepo.findSubscriptionByUserId(user._id);
    return sanitizeUser(user, subscription);
  },

  async updatePreferences(userId, prefs) {
    const setPayload = {};
    for (const [key, value] of Object.entries(prefs)) {
      if (value !== undefined) {
        setPayload[`preferences.${key}`] = value;
      }
    }

    const user = await userRepo.updateById(userId, setPayload);
    if (!user) {
      throw new ApiError(404, 'User not found', 'NOT_FOUND');
    }
    const subscription = await authRepo.findSubscriptionByUserId(user._id);
    return sanitizeUser(user, subscription);
  },
};
