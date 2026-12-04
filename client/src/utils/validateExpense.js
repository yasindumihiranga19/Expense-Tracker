/**
 * Client-side validation for fast feedback. Mirrors the server rules
 * (server/src/validators/expense.schema.js); the server still validates
 * everything, because the API can be called without this UI.
 *
 * @returns {Record<string, string>} field -> message (empty object when valid)
 */
export function validateExpense({ title, amount, category }) {
  const errors = {};

  const trimmedTitle = title.trim();
  if (!trimmedTitle) errors.title = 'Title is required';
  else if (trimmedTitle.length > 100) errors.title = 'Title must be 100 characters or less';

  if (amount.trim() === '') errors.amount = 'Amount is required';
  else if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) errors.amount = 'Enter a number with at most 2 decimal places';
  else if (Number(amount) <= 0) errors.amount = 'Amount must be greater than 0';

  if (!category) errors.category = 'Choose a category';

  return errors;
}
