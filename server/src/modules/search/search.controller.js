import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { searchService } from './search.service.js';

export const searchController = {
  search: asyncHandler(async (req, res) => {
    const result = await searchService.search(req.user._id, req.query);
    return ApiResponse.send(res, 200, 'Search completed', result);
  }),
};
