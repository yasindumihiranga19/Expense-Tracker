import { useRef, useState } from 'react';
import { validateExpense } from '../../utils/validateExpense.js';
import styles from './ExpenseForm.module.css';

const EMPTY_FORM = { title: '', amount: '', category: '' };

/**
 * Presentational form: it validates and collects input, then hands clean
 * values to `onAdd`. It does not know how expenses are saved.
 */
export function ExpenseForm({ categories, onAdd }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleRef = useRef(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    // Clear a field's error as soon as the user edits it
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const validationErrors = validateExpense(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onAdd({
        title: values.title.trim(),
        amount: Number(values.amount),
        category: values.category,
      });
      setValues(EMPTY_FORM);
      setErrors({});
      titleRef.current?.focus();
    } catch (err) {
      // Show server-side field errors next to the right input
      if (err.details?.length) {
        setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      } else {
        setFormError(err.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card" aria-labelledby="form-heading">
      <h2 id="form-heading" className={styles.heading}>
        Add an expense
      </h2>

      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="title">Title</label>
          <input
            ref={titleRef}
            id="title"
            name="title"
            type="text"
            maxLength={100}
            placeholder="e.g. Lunch"
            value={values.title}
            onChange={handleChange}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : undefined}
          />
          {errors.title && (
            <p id="title-error" className={styles.error}>
              {errors.title}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="amount">Amount (LKR)</label>
          <input
            id="amount"
            name="amount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={values.amount}
            onChange={handleChange}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'amount-error' : undefined}
          />
          {errors.amount && (
            <p id="amount-error" className={styles.error}>
              {errors.amount}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={values.category}
            onChange={handleChange}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'category-error' : undefined}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p id="category-error" className={styles.error}>
              {errors.category}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className={styles.formError}>
            {formError}
          </p>
        )}

        <button type="submit" className={styles.submit} disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add expense'}
        </button>
      </form>
    </section>
  );
}
