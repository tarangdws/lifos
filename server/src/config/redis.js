import Redis from 'ioredis';
import { env } from './env.js';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: true,
  retryStrategy(times) {
    if (times > 5) return null;
    return Math.min(times * 200, 2000);
  },
});

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('error', (err) => {
  console.warn(`⚠️ Redis error: ${err.message}`);
});

/**
 * Attempt to connect to Redis without crashing startup if Redis is temporarily unavailable.
 */
export async function connectRedis() {
  try {
    await redis.connect();
  } catch (err) {
    console.warn(`⚠️ Redis unavailable at startup (${err.message}). Continuing with fallback.`);
  }
}

/**
 * Check Redis connection status.
 * @returns {Promise<'connected' | 'disconnected'>}
 */
export async function getRedisStatus() {
  try {
    if (redis.status !== 'ready') return 'disconnected';
    const pong = await redis.ping();
    return pong === 'PONG' ? 'connected' : 'disconnected';
  } catch {
    return 'disconnected';
  }
}
