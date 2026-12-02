/**
 * Format integer minor units (e.g. paise/cents) into localized currency display.
 * @param {number} amountMinor
 * @param {string} [currency='INR']
 * @returns {string}
 */
export function formatMinorCurrency(amountMinor = 0, currency = 'INR') {
  const major = (amountMinor || 0) / 100;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
}
