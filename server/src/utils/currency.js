import { redis } from '../config/redis.js';

const FALLBACK_RATES_FROM_USD = {
  USD: 1,
  INR: 85.0,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.67,
  SGD: 1.34,
  AUD: 1.54,
  CAD: 1.4,
  JPY: 150.0,
};

const CACHE_KEY = 'lifos:fx:usd_rates';

/**
 * Fetch USD-based exchange rates, cached in Redis for 12 hours with safe fallback.
 * @returns {Promise<Record<string, number>>}
 */
export async function getExchangeRates() {
  try {
    if (redis.status === 'ready') {
      const cached = await redis.get(CACHE_KEY);
      if (cached) return JSON.parse(cached);
    }

    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.rates) {
        if (redis.status === 'ready') {
          await redis.set(CACHE_KEY, JSON.stringify(data.rates), 'EX', 43200);
        }
        return data.rates;
      }
    }
  } catch {
    // Fallback silently to static rates
  }

  return FALLBACK_RATES_FROM_USD;
}

/**
 * Convert integer minor units from one ISO currency to another.
 * @param {number} amountMinor
 * @param {string} fromCurrency
 * @param {string} toCurrency
 * @param {Record<string, number>} rates
 * @returns {number}
 */
export function convertMinorCurrency(amountMinor, fromCurrency = 'INR', toCurrency = 'INR', rates = FALLBACK_RATES_FROM_USD) {
  const from = (fromCurrency || 'INR').toUpperCase();
  const to = (toCurrency || 'INR').toUpperCase();
  if (from === to) return amountMinor || 0;

  const fromRate = rates[from] || FALLBACK_RATES_FROM_USD[from] || 1;
  const toRate = rates[to] || FALLBACK_RATES_FROM_USD[to] || 1;

  return Math.round(((amountMinor || 0) / fromRate) * toRate);
}
