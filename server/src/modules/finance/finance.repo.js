import { Budget } from './budget.model.js';
import { Expense } from './expense.model.js';

export const financeRepo = {
  findExpensesByUser(userId, filter = {}) {
    return Expense.find({ userId, ...filter }).sort({ occurredAt: -1 }).lean();
  },

  createExpense(data) {
    return Expense.create(data);
  },

  deleteExpense(id, userId) {
    return Expense.findOneAndDelete({ _id: id, userId }).lean();
  },

  findBudgetsByMonth(userId, month) {
    return Budget.find({ userId, month }).sort({ category: 1 }).lean();
  },

  upsertBudget(userId, month, category, data) {
    return Budget.findOneAndUpdate(
      { userId, month, category },
      { $set: data },
      { new: true, upsert: true, runValidators: true }
    ).lean();
  },

  deleteBudget(id, userId) {
    return Budget.findOneAndDelete({ _id: id, userId }).lean();
  },
};
