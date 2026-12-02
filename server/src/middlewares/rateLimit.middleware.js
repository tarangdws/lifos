import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { redis } from '../config/redis.js';

/**
 * Create a rate limiter backed by Redis when connected, falling back to memory store.
 * @param {Object} options
 * @param {number} [options.windowMs=900000]
 * @param {number} [options.max=200]
 * @param {string} [options.prefix='rl:api:']
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 200, prefix = 'rl:api:' } = {}) {
  const config = {
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later.',
      },
    },
  };

  if (redis.status === 'ready') {
    config.store = new RedisStore({
      sendCommand: (...args) => redis.call(...args),
      prefix,
    });
  }

  return rateLimit(config);
}
