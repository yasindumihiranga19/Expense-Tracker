import { useExpenses } from './hooks/useExpenses.js';
import { TotalCard } from './components/TotalCard/TotalCard.jsx';
import { ExpenseForm } from './components/ExpenseForm/ExpenseForm.jsx';
import { ExpenseList } from './components/ExpenseList/ExpenseList.jsx';
import styles from './App.module.css';

/** Page layout only: data comes from the hook, rendering from the components. */
export default function App() {
  const { expenses, total, categories, status, error, addExpense, deleteExpense, retry } =
    useExpenses();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Expense Tracker</h1>
        <p className={styles.subtitle}>Record your spending and see the total at a glance.</p>
      </header>

      {error && (
        <div role="alert" className={styles.banner}>
          <span>{error}</span>
          {status === 'error' && (
            <button type="button" onClick={retry} className={styles.retry}>
              Try again
            </button>
          )}
        </div>
      )}

      <main className={styles.layout}>
        <div className={styles.sidebar}>
          <TotalCard total={total} count={expenses.length} />
          <ExpenseForm categories={categories} onAdd={addExpense} />
        </div>
        <ExpenseList expenses={expenses} isLoading={status === 'loading'} onDelete={deleteExpense} />
      </main>
    </div>
  );
}
