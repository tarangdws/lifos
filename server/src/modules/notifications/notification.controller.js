import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import { notificationRepo } from './notification.repo.js';

export const notificationController = {
  list: asyncHandler(async (req, res) => {
    const [notifications, unreadCount] = await Promise.all([
      notificationRepo.findByUser(req.user._id),
      notificationRepo.countUnread(req.user._id),
    ]);
    return ApiResponse.send(res, 200, 'Notifications fetched', { notifications, unreadCount });
  }),

  markRead: asyncHandler(async (req, res) => {
    const notification = await notificationRepo.markRead(req.params.id, req.user._id);
    if (!notification) throw new ApiError(404, 'Notification not found', 'NOT_FOUND');
    return ApiResponse.send(res, 200, 'Notification marked as read', { notification });
  }),

  markAllRead: asyncHandler(async (req, res) => {
    await notificationRepo.markAllRead(req.user._id);
    return ApiResponse.send(res, 200, 'All notifications marked as read');
  }),
};
