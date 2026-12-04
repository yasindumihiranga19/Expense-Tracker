import { formatCurrency } from '../../utils/formatCurrency.js';
import styles from './TotalCard.module.css';

export function TotalCard({ total, count }) {
  return (
    <section className={`card ${styles.totalCard}`} aria-labelledby="total-heading">
      <h2 id="total-heading" className={styles.label}>
        Total expenses
      </h2>
      {/* aria-live announces the new total to screen readers when it changes */}
      <p className={styles.amount} aria-live="polite">
        {formatCurrency(total)}
      </p>
      <p className={styles.count}>
        {count} {count === 1 ? 'expense' : 'expenses'}
      </p>
    </section>
  );
}
