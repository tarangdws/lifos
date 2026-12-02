import { ApiError } from '../../utils/ApiError.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { scheduleReminderJob } from '../../queues/reminder.queue.js';
import { Reminder } from './reminder.model.js';

export const reminderController = {
  list: asyncHandler(async (req, res) => {
    const reminders = await Reminder.find({ userId: req.user._id }).sort({ remindAt: 1 }).lean();
    return ApiResponse.send(res, 200, 'Reminders fetched', { reminders });
  }),

  create: asyncHandler(async (req, res) => {
    const reminder = await Reminder.create({
      ...req.body,
      userId: req.user._id,
      remindAt: new Date(req.body.remindAt),
    });

    const bullJobId = await scheduleReminderJob({
      reminderId: reminder._id,
      userId: req.user._id,
      title: reminder.title,
      remindAt: reminder.remindAt,
    });

    if (bullJobId) {
      reminder.bullJobId = String(bullJobId);
      await reminder.save();
    }

    return ApiResponse.send(res, 201, 'Reminder scheduled', { reminder });
  }),

  remove: asyncHandler(async (req, res) => {
    const deleted = await Reminder.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) throw new ApiError(404, 'Reminder not found', 'NOT_FOUND');
    return ApiResponse.send(res, 200, 'Reminder deleted');
  }),
};
