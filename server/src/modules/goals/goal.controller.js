import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { goalService } from './goal.service.js';

export const goalController = {
  list: asyncHandler(async (req, res) => {
    const goals = await goalService.list(req.user._id);
    return ApiResponse.send(res, 200, 'Goals fetched', { goals });
  }),

  create: asyncHandler(async (req, res) => {
    const goal = await goalService.create(req.user._id, req.body);
    return ApiResponse.send(res, 201, 'Goal created', { goal });
  }),

  update: asyncHandler(async (req, res) => {
    const goal = await goalService.update(req.user._id, req.params.id, req.body);
    return ApiResponse.send(res, 200, 'Goal updated', { goal });
  }),

  remove: asyncHandler(async (req, res) => {
    await goalService.remove(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Goal deleted');
  }),
};
