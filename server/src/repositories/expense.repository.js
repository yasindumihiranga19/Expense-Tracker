import { pool } from '../config/db.js';

/**
 * Repository: the ONLY place that talks to the database.
 * Every query uses $1, $2 placeholders, so user input is never
 * concatenated into SQL (this prevents SQL injection).
 */

// pg returns NUMERIC as a string to avoid precision loss; convert for the API.
function toExpense(row) {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    category: row.category,
    createdAt: row.created_at,
  };
}

export async function findAll() {
  const { rows } = await pool.query(
    `SELECT id, title, amount, category, created_at
       FROM expenses
      ORDER BY created_at DESC, id DESC`,
  );
  return rows.map(toExpense);
}

export async function getTotal() {
  // SUM runs on exact decimals in PostgreSQL; COALESCE returns 0 for an empty table.
  const { rows } = await pool.query('SELECT COALESCE(SUM(amount), 0) AS total FROM expenses');
  return Number(rows[0].total);
}

export async function create({ title, amount, category }) {
  const { rows } = await pool.query(
    `INSERT INTO expenses (title, amount, category)
     VALUES ($1, $2, $3)
     RETURNING id, title, amount, category, created_at`,
    [title, amount, category],
  );
  return toExpense(rows[0]);
}

/** @returns {Promise<boolean>} true if a row was deleted */
export async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM expenses WHERE id = $1', [id]);
  return rowCount > 0;
}
