import { ApiError } from '../../utils/ApiError.js';
import { convertMinorCurrency, getExchangeRates } from '../../utils/currency.js';
import { financeRepo } from './finance.repo.js';

function getMonthBounds(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
}

export const financeService = {
  async listExpenses(user, query = {}) {
    const displayCurrency = (query.displayCurrency || user.preferences?.currency || 'INR').toUpperCase();
    const filter = {};
    if (query.month && /^\d{4}-\d{2}$/.test(query.month)) {
      const { start, end } = getMonthBounds(query.month);
      filter.occurredAt = { $gte: start, $lt: end };
    }
    if (query.type) filter.type = query.type;

    const [expenses, rates] = await Promise.all([
      financeRepo.findExpensesByUser(user._id, filter),
      getExchangeRates(),
    ]);

    return expenses.map((e) => ({
      ...e,
      displayCurrency,
      convertedAmountMinor: convertMinorCurrency(e.amountMinor, e.currency, displayCurrency, rates),
    }));
  },

  async createExpense(user, payload) {
    const currency = (payload.currency || user.preferences?.currency || 'INR').toUpperCase();
    return financeRepo.createExpense({
      ...payload,
      userId: user._id,
      currency,
      occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : new Date(),
    });
  },

  async deleteExpense(userId, id) {
    const deleted = await financeRepo.deleteExpense(id, userId);
    if (!deleted) throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');
    return deleted;
  },

  async getSummary(user, query = {}) {
    const month = query.month && /^\d{4}-\d{2}$/.test(query.month)
      ? query.month
      : new Date().toISOString().slice(0, 7);
    const displayCurrency = (query.displayCurrency || user.preferences?.currency || 'INR').toUpperCase();
    const { start, end } = getMonthBounds(month);

    const [expenses, budgets, rates] = await Promise.all([
      financeRepo.findExpensesByUser(user._id, { occurredAt: { $gte: start, $lt: end } }),
      financeRepo.findBudgetsByMonth(user._id, month),
      getExchangeRates(),
    ]);

    let totalExpenseMinor = 0;
    let totalIncomeMinor = 0;
    const byCategoryMap = {};

    for (const item of expenses) {
      const converted = convertMinorCurrency(item.amountMinor, item.currency, displayCurrency, rates);
      if (item.type === 'income') {
        totalIncomeMinor += converted;
      } else {
        totalExpenseMinor += converted;
        byCategoryMap[item.category] = (byCategoryMap[item.category] || 0) + converted;
      }
    }

    const byCategory = Object.entries(byCategoryMap).map(([category, amountMinor]) => ({
      category,
      amountMinor,
    }));

    const budgetProgress = budgets.map((b) => {
      const limitConverted = convertMinorCurrency(b.limitMinor, b.currency, displayCurrency, rates);
      const spentMinor = byCategoryMap[b.category] || 0;
      const pct = limitConverted > 0 ? Math.round((spentMinor / limitConverted) * 100) : 0;
      return {
        ...b,
        displayCurrency,
        limitConvertedMinor: limitConverted,
        spentMinor,
        usedPct: pct,
        isOverThreshold: pct >= (b.alertThresholdPct || 80),
      };
    });

    return {
      month,
      displayCurrency,
      totalIncomeMinor,
      totalExpenseMinor,
      netMinor: totalIncomeMinor - totalExpenseMinor,
      byCategory,
      budgets: budgetProgress,
    };
  },

  async upsertBudget(user, payload) {
    const currency = (payload.currency || user.preferences?.currency || 'INR').toUpperCase();
    return financeRepo.upsertBudget(user._id, payload.month, payload.category, {
      limitMinor: payload.limitMinor,
      currency,
      alertThresholdPct: payload.alertThresholdPct,
    });
  },

  async deleteBudget(userId, id) {
    const deleted = await financeRepo.deleteBudget(id, userId);
    if (!deleted) throw new ApiError(404, 'Budget not found', 'NOT_FOUND');
    return deleted;
  },
};
