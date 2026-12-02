import { ApiError } from '../../utils/ApiError.js';
import { getUserPlanLimits } from '../subscriptions/entitlements.js';
import { goalRepo } from './goal.repo.js';

export const goalService = {
  list(userId) {
    return goalRepo.findAllByUser(userId);
  },

  async create(userId, payload) {
    const { plan, limits } = await getUserPlanLimits(userId);
    const activeCount = await goalRepo.countActiveByUser(userId);

    if (activeCount >= limits.maxGoals) {
      throw new ApiError(
        403,
        `Free plan supports up to ${limits.maxGoals} active goals. Upgrade to Pro for unlimited goals.`,
        'ENTITLEMENT_LIMIT_REACHED',
        [{ plan, limit: limits.maxGoals }]
      );
    }

    const status = payload.currentValue >= payload.targetValue ? 'completed' : 'active';
    return goalRepo.create({
      ...payload,
      userId,
      status,
      targetDate: payload.targetDate ? new Date(payload.targetDate) : null,
    });
  },

  async update(userId, id, payload) {
    const update = { ...payload };
    if (payload.targetDate !== undefined) {
      update.targetDate = payload.targetDate ? new Date(payload.targetDate) : null;
    }
    const goal = await goalRepo.updateByIdAndUser(id, userId, update);
    if (!goal) throw new ApiError(404, 'Goal not found', 'NOT_FOUND');
    return goal;
  },

  async remove(userId, id) {
    const deleted = await goalRepo.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Goal not found', 'NOT_FOUND');
    return deleted;
  },
};
