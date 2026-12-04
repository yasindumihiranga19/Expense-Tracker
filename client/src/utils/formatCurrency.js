const formatter = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  minimumFractionDigits: 2,
});

/** 1250.5 -> "LKR 1,250.50" (one currency, formatted the same everywhere) */
export function formatCurrency(amount) {
  return formatter.format(amount);
}
