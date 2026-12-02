import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { userService } from './user.service.js';

export const userController = {
  updateProfile: asyncHandler(async (req, res) => {
    const user = await userService.updateProfile(req.user._id, req.body);
    return ApiResponse.send(res, 200, 'Profile updated', { user });
  }),

  updatePreferences: asyncHandler(async (req, res) => {
    const user = await userService.updatePreferences(req.user._id, req.body);
    return ApiResponse.send(res, 200, 'Preferences updated', { user });
  }),
};
