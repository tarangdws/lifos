import test from 'node:test';
import assert from 'node:assert/strict';
import { convertMinorCurrency } from '../src/utils/currency.js';

const MOCK_RATES = {
  USD: 1,
  INR: 85,
  EUR: 0.9,
};

test('convertMinorCurrency returns identical amount when currencies match', () => {
  assert.equal(convertMinorCurrency(50000, 'INR', 'INR', MOCK_RATES), 50000);
});

test('convertMinorCurrency converts USD minor units to INR minor units', () => {
  assert.equal(convertMinorCurrency(1000, 'USD', 'INR', MOCK_RATES), 85000);
});

test('convertMinorCurrency converts INR minor units to USD minor units', () => {
  assert.equal(convertMinorCurrency(85000, 'INR', 'USD', MOCK_RATES), 1000);
});

test('convertMinorCurrency handles lowercase currency codes', () => {
  assert.equal(convertMinorCurrency(1000, 'usd', 'eur', MOCK_RATES), 900);
});
