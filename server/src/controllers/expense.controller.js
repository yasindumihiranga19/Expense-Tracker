import * as expenseService from '../services/expense.service.js';
import { CATEGORIES } from '../constants/categories.js';

/**
 * Controller: translates HTTP into service calls and back.
 * Input has already been validated by middleware when we get here.
 * Express 5 forwards rejected promises to the error handler,
 * so no try/catch is needed.
 */

export async function getExpenses(req, res) {
  const { expenses, total } = await expenseService.listExpenses();
  res.json({ data: expenses, total });
}

export async function createExpense(req, res) {
  const expense = await expenseService.addExpense(req.body);
  res.status(201).json({ data: expense });
}

export async function deleteExpense(req, res) {
  await expenseService.deleteExpense(req.params.id);
  res.status(204).end();
}

export function getCategories(req, res) {
  res.json({ data: CATEGORIES });
}
