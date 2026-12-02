import { Notification } from './notification.model.js';

export const notificationRepo = {
  findByUser(userId, limit = 30) {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
  },

  countUnread(userId) {
    return Notification.countDocuments({ userId, isRead: false });
  },

  create(data) {
    return Notification.create(data);
  },

  markRead(id, userId) {
    return Notification.findOneAndUpdate(
      { _id: id, userId },
      { $set: { isRead: true, readAt: new Date() } },
      { new: true }
    ).lean();
  },

  markAllRead(userId) {
    return Notification.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
  },
};
