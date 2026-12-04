import { ExpenseItem } from '../ExpenseItem/ExpenseItem.jsx';
import styles from './ExpenseList.module.css';

/** Shows the right thing for each state: loading, empty, or the list. */
export function ExpenseList({ expenses, isLoading, onDelete }) {
  return (
    <section className="card" aria-labelledby="list-heading">
      <h2 id="list-heading" className={styles.heading}>
        Expenses
      </h2>

      {isLoading && <p className={styles.message}>Loading expenses...</p>}

      {!isLoading && expenses.length === 0 && (
        <p className={styles.message}>No expenses yet. Add your first one using the form.</p>
      )}

      {!isLoading && expenses.length > 0 && (
        <ul className={styles.list}>
          {expenses.map((expense) => (
            <ExpenseItem key={expense.id} expense={expense} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}
