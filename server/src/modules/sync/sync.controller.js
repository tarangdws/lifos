import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { syncService } from './sync.service.js';

export const syncController = {
  push: asyncHandler(async (req, res) => {
    const results = await syncService.pushMutations(req.user._id, req.body.mutations);
    return ApiResponse.send(res, 200, 'Sync processed', { results });
  }),
};
