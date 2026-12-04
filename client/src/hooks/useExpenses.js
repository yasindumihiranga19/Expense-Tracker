import { useCallback, useEffect, useState } from 'react';
import { expensesApi } from '../api/expenses.js';

/**
 * Owns all expense data and the requests that change it.
 * Components get plain values and functions, and never deal with fetch.
 *
 * After every change the list is reloaded from the server, so the total
 * always comes from the database (the single source of truth).
 */
export function useExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Initial load (and reload after "Try again"). The `ignore` flag is the
  // pattern from the React docs: it drops a response that arrives after the
  // component unmounted or a newer request started.
  useEffect(() => {
    let ignore = false;

    Promise.all([expensesApi.categories(), expensesApi.list()])
      .then(([loadedCategories, { data, total: loadedTotal }]) => {
        if (ignore) return;
        setCategories(loadedCategories);
        setExpenses(data);
        setTotal(loadedTotal);
        setError(null);
        setStatus('ready');
      })
      .catch((err) => {
        if (ignore) return;
        setError(err.message);
        setStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setStatus('loading');
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const refreshExpenses = useCallback(async () => {
    const { data, total: newTotal } = await expensesApi.list();
    setExpenses(data);
    setTotal(newTotal);
  }, []);

  /** Throws ApiError so the form can show field errors from the server. */
  const addExpense = useCallback(
    async (expense) => {
      await expensesApi.create(expense);
      await refreshExpenses();
    },
    [refreshExpenses],
  );

  const deleteExpense = useCallback(
    async (id) => {
      setError(null);
      try {
        await expensesApi.remove(id);
        await refreshExpenses();
      } catch (err) {
        setError(err.message);
      }
    },
    [refreshExpenses],
  );

  return { expenses, total, categories, status, error, addExpense, deleteExpense, retry };
}
