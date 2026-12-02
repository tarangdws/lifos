import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { eventService } from './event.service.js';

export const eventController = {
  list: asyncHandler(async (req, res) => {
    const events = await eventService.list(req.user._id, req.query);
    return ApiResponse.send(res, 200, 'Events fetched', { events });
  }),

  create: asyncHandler(async (req, res) => {
    const event = await eventService.create(req.user._id, req.body);
    return ApiResponse.send(res, 201, 'Event created', { event });
  }),

  update: asyncHandler(async (req, res) => {
    const event = await eventService.update(req.user._id, req.params.id, req.body);
    return ApiResponse.send(res, 200, 'Event updated', { event });
  }),

  remove: asyncHandler(async (req, res) => {
    await eventService.remove(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Event deleted');
  }),
};
