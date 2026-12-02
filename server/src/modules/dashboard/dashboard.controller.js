import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { dashboardService } from './dashboard.service.js';

export const dashboardController = {
  getMyDay: asyncHandler(async (req, res) => {
    const data = await dashboardService.getMyDay(req.user);
    return ApiResponse.send(res, 200, 'My Day fetched', data);
  }),

  getWidgets: asyncHandler(async (req, res) => {
    const widgets = await dashboardService.getWidgets(req.user._id);
    return ApiResponse.send(res, 200, 'Widgets fetched', { widgets });
  }),

  updateWidgets: asyncHandler(async (req, res) => {
    const widgets = await dashboardService.updateWidgets(req.user._id, req.body.widgets);
    return ApiResponse.send(res, 200, 'Widgets updated', { widgets });
  }),
};
