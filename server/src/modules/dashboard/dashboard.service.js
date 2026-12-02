import mongoose from 'mongoose';
import { convertMinorCurrency, getExchangeRates } from '../../utils/currency.js';
import { dashboardRepo } from './dashboard.repo.js';

export const dashboardService = {
  async getWidgets(userId) {
    return dashboardRepo.findOrInitWidgets(userId);
  },

  async updateWidgets(userId, widgets) {
    await dashboardRepo.findOrInitWidgets(userId);
    return dashboardRepo.bulkUpdateWidgets(userId, widgets);
  },

  async getMyDay(user) {
    const userObjectId = new mongoose.Types.ObjectId(user._id);
    const now = new Date();
    const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const [tasks, events, notes, monthExpenses] = await Promise.all([
      dashboardRepo.safeQueryCollection(
        'tasks',
        { userId: userObjectId, status: { $ne: 'done' } },
        { sort: { dueAt: 1, createdAt: -1 }, limit: 5 }
      ),
      dashboardRepo.safeQueryCollection(
        'events',
        { userId: userObjectId, startAt: { $gte: startOfDay, $lt: endOfDay } },
        { sort: { startAt: 1 }, limit: 5 }
      ),
      dashboardRepo.safeQueryCollection(
        'notes',
        { userId: userObjectId, isArchived: { $ne: true } },
        { sort: { isPinned: -1, updatedAt: -1 }, limit: 4 }
      ),
      dashboardRepo.safeQueryCollection(
        'expenses',
        { userId: userObjectId, occurredAt: { $gte: startOfMonth } },
        { sort: { occurredAt: -1 }, limit: 100 }
      ),
    ]);

    const displayCurrency = (user.preferences?.currency || 'INR').toUpperCase();
    const rates = await getExchangeRates();

    const totalExpenseMinor = monthExpenses
      .filter((e) => e.type === 'expense')
      .reduce((sum, e) => sum + convertMinorCurrency(e.amountMinor || 0, e.currency || 'INR', displayCurrency, rates), 0);

    const totalIncomeMinor = monthExpenses
      .filter((e) => e.type === 'income')
      .reduce((sum, e) => sum + convertMinorCurrency(e.amountMinor || 0, e.currency || 'INR', displayCurrency, rates), 0);

    return {
      date: now.toISOString(),
      timezone: user.preferences?.timezone || 'Asia/Kolkata',
      currency: user.preferences?.currency || 'INR',
      briefing: {
        summary: `You have ${tasks.length} active task(s) and ${events.length} event(s) scheduled today.`,
      },
      tasks,
      events,
      notes,
      financeSummary: {
        currency: user.preferences?.currency || 'INR',
        totalExpenseMinor,
        totalIncomeMinor,
        transactionsCount: monthExpenses.length,
      },
    };
  },
};
