/**
 * The single source of truth for expense categories.
 * The API validates against this list and the client loads it from
 * GET /api/categories, so the two can never drift apart.
 */
export const CATEGORIES = Object.freeze([
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Entertainment',
  'Health',
  'Other',
]);
