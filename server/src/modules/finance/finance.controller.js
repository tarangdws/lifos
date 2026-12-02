import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { financeService } from './finance.service.js';

export const financeController = {
  getSummary: asyncHandler(async (req, res) => {
    const summary = await financeService.getSummary(req.user, req.query);
    return ApiResponse.send(res, 200, 'Finance summary fetched', summary);
  }),

  listExpenses: asyncHandler(async (req, res) => {
    const expenses = await financeService.listExpenses(req.user, req.query);
    return ApiResponse.send(res, 200, 'Transactions fetched', { expenses });
  }),

  createExpense: asyncHandler(async (req, res) => {
    const expense = await financeService.createExpense(req.user, req.body);
    return ApiResponse.send(res, 201, 'Transaction recorded', { expense });
  }),

  deleteExpense: asyncHandler(async (req, res) => {
    await financeService.deleteExpense(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Transaction deleted');
  }),

  upsertBudget: asyncHandler(async (req, res) => {
    const budget = await financeService.upsertBudget(req.user, req.body);
    return ApiResponse.send(res, 200, 'Budget saved', { budget });
  }),

  deleteBudget: asyncHandler(async (req, res) => {
    await financeService.deleteBudget(req.user._id, req.params.id);
    return ApiResponse.send(res, 200, 'Budget deleted');
  }),
};
