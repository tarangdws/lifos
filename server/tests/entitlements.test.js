import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAN_LIMITS } from '../src/modules/subscriptions/entitlements.js';

test('Free plan enforces expected quotas', () => {
  assert.equal(PLAN_LIMITS.free.maxHabits, 5);
  assert.equal(PLAN_LIMITS.free.maxGoals, 3);
  assert.equal(PLAN_LIMITS.free.aiDailyRequests, 20);
  assert.equal(PLAN_LIMITS.free.maxStorageBytes, 100 * 1024 * 1024);
});

test('Pro plan provides expanded quotas', () => {
  assert.equal(PLAN_LIMITS.pro.maxHabits, Infinity);
  assert.equal(PLAN_LIMITS.pro.maxGoals, Infinity);
  assert.equal(PLAN_LIMITS.pro.aiDailyRequests, 500);
  assert.equal(PLAN_LIMITS.pro.maxStorageBytes, 10 * 1024 * 1024 * 1024);
});
