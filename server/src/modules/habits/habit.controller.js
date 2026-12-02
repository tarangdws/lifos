import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { habitService } from './habit.service.js';

export const habitController = {
  list: asyncHandler(async (req, res) => {
    const habits = await habitService.list(req.user._id);
    return ApiResponse.send(res, 200, 'Habits fetched', { habits });
  }),

  create: asyncHandler(async (req, res) => {
    const habit = await habitService.create(req.user._id, req.body);
    return ApiResponse.send(res, 201, 'Habit created', { habit });
  }),

  checkIn: asyncHandler(async (req, res) => {
    const habit = await habitService.checkIn(req.user._id, req.params.id, req.body?.date);
    return ApiResponse.send(res, 200, 'Habit updated', { habit });
  }),

  remove: asyncHandler(async (req, res) => {
    await habitService.remove(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Habit deleted');
  }),
};
