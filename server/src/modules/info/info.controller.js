import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { infoService } from './info.service.js';

export const infoController = {
  weather: asyncHandler(async (req, res) => {
    const data = await infoService.getWeather(req.query.city);
    return ApiResponse.send(res, 200, 'Weather fetched', data);
  }),

  exchangeRates: asyncHandler(async (req, res) => {
    const base = req.query.base || req.user?.preferences?.currency || 'INR';
    const data = await infoService.getRates(base);
    return ApiResponse.send(res, 200, 'Exchange rates fetched', data);
  }),

  holidays: asyncHandler(async (req, res) => {
    const data = await infoService.getHolidays(req.query.country, req.query.year);
    return ApiResponse.send(res, 200, 'Public holidays fetched', data);
  }),

  news: asyncHandler(async (req, res) => {
    const data = await infoService.getNews();
    return ApiResponse.send(res, 200, 'News fetched', data);
  }),
};
