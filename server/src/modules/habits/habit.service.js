import { ApiError } from '../../utils/ApiError.js';
import { getUserPlanLimits } from '../subscriptions/entitlements.js';
import { habitRepo } from './habit.repo.js';

function computeStreaks(completedDates) {
  if (!completedDates.length) return { current: 0, best: 0 };
  const sorted = [...new Set(completedDates)].sort();
  let best = 1;
  let run = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`);
    const curr = new Date(`${sorted[i]}T00:00:00Z`);
    const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }

  return { current: run, best };
}

export const habitService = {
  list(userId) {
    return habitRepo.findActiveByUser(userId);
  },

  async create(userId, payload) {
    const { plan, limits } = await getUserPlanLimits(userId);
    const activeCount = await habitRepo.countActiveByUser(userId);

    if (activeCount >= limits.maxHabits) {
      throw new ApiError(
        403,
        `Free plan supports up to ${limits.maxHabits} active habits. Upgrade to Pro for unlimited habits.`,
        'ENTITLEMENT_LIMIT_REACHED',
        [{ plan, limit: limits.maxHabits }]
      );
    }

    return habitRepo.create({ ...payload, userId });
  },

  async checkIn(userId, id, dateStr) {
    const habit = await habitRepo.findByIdAndUser(id, userId);
    if (!habit) throw new ApiError(404, 'Habit not found', 'NOT_FOUND');

    const date = dateStr || new Date().toISOString().slice(0, 10);
    const exists = habit.completedDates.includes(date);

    if (exists) {
      habit.completedDates = habit.completedDates.filter((d) => d !== date);
    } else {
      habit.completedDates.push(date);
    }

    const { current, best } = computeStreaks(habit.completedDates);
    habit.streakCurrent = current;
    habit.streakBest = Math.max(habit.streakBest, best);
    await habit.save();

    return habit.toObject();
  },

  async remove(userId, id) {
    const deleted = await habitRepo.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Habit not found', 'NOT_FOUND');
    return deleted;
  },
};
