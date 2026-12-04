import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/formatDate.js';
import styles from './ExpenseItem.module.css';

export function ExpenseItem({ expense, onDelete }) {
  function handleDelete() {
    // A simple confirmation prevents deleting data by a mis-click
    if (window.confirm(`Delete "${expense.title}"?`)) {
      onDelete(expense.id);
    }
  }

  return (
    <li className={styles.item}>
      <div className={styles.details}>
        <p className={styles.title}>{expense.title}</p>
        <p className={styles.meta}>
          <span className={styles.pill}>{expense.category}</span>
          <time dateTime={expense.createdAt}>{formatDate(expense.createdAt)}</time>
        </p>
      </div>
      <p className={styles.amount}>{formatCurrency(expense.amount)}</p>
      <button
        type="button"
        className={styles.deleteButton}
        onClick={handleDelete}
        aria-label={`Delete ${expense.title}`}
      >
        Delete
      </button>
    </li>
  );
}
