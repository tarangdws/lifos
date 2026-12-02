import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { taskService } from './task.service.js';

export const taskController = {
  list: asyncHandler(async (req, res) => {
    const tasks = await taskService.list(req.user._id, req.query);
    return ApiResponse.send(res, 200, 'Tasks fetched', { tasks });
  }),

  create: asyncHandler(async (req, res) => {
    const task = await taskService.create(req.user._id, req.body);
    return ApiResponse.send(res, 201, 'Task created', { task });
  }),

  update: asyncHandler(async (req, res) => {
    const task = await taskService.update(req.user._id, req.params.id, req.body);
    return ApiResponse.send(res, 200, 'Task updated', { task });
  }),

  remove: asyncHandler(async (req, res) => {
    await taskService.remove(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Task deleted');
  }),
};
