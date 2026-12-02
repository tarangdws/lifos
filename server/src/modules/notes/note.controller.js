import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { noteService } from './note.service.js';

export const noteController = {
  list: asyncHandler(async (req, res) => {
    const notes = await noteService.list(req.user._id, req.query);
    return ApiResponse.send(res, 200, 'Notes fetched', { notes });
  }),

  create: asyncHandler(async (req, res) => {
    const note = await noteService.create(req.user._id, req.body);
    return ApiResponse.send(res, 201, 'Note created', { note });
  }),

  update: asyncHandler(async (req, res) => {
    const note = await noteService.update(req.user._id, req.params.id, req.body);
    return ApiResponse.send(res, 200, 'Note updated', { note });
  }),

  remove: asyncHandler(async (req, res) => {
    await noteService.remove(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Note deleted');
  }),
};
