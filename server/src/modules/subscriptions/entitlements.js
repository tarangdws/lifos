import { Subscription } from './subscription.model.js';

export const PLAN_LIMITS = {
  free: {
    maxHabits: 5,
    maxGoals: 3,
    maxStorageBytes: 100 * 1024 * 1024,
    aiDailyRequests: 20,
  },
  pro: {
    maxHabits: Infinity,
    maxGoals: Infinity,
    maxStorageBytes: 10 * 1024 * 1024 * 1024,
    aiDailyRequests: 500,
  },
};

export async function getUserPlanLimits(userId) {
  const sub = await Subscription.findOne({ userId }).lean();
  const plan = sub?.status === 'active' && sub?.plan === 'pro' ? 'pro' : 'free';
  return { plan, limits: PLAN_LIMITS[plan] };
}
