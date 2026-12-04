/**
 * Every HTTP call the app makes lives in this file. Components never call
 * fetch directly, so changing the API (URL, headers, auth) touches one place.
 */
const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

/** An error from the API, carrying the status code and field-level details. */
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  if (response.status === 204) return null;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = body?.error ?? {};
    throw new ApiError(error.message ?? 'Something went wrong.', response.status, error.details);
  }
  return body;
}

export const expensesApi = {
  /** @returns {Promise<{ data: Array, total: number }>} */
  list: () => request('/expenses'),
  create: (expense) => request('/expenses', { method: 'POST', body: JSON.stringify(expense) }),
  remove: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
  categories: () => request('/categories').then((body) => body.data),
};
