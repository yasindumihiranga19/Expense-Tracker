import * as expenseRepository from '../repositories/expense.repository.js';
import { AppError } from '../utils/AppError.js';

/**
 * Service: business rules. It knows nothing about HTTP (no req/res),
 * so it can be unit tested by mocking the repository.
 */

export async function listExpenses() {
  const [expenses, total] = await Promise.all([
    expenseRepository.findAll(),
    expenseRepository.getTotal(),
  ]);
  return { expenses, total };
}

export async function addExpense(input) {
  return expenseRepository.create(input);
}

export async function deleteExpense(id) {
  const deleted = await expenseRepository.remove(id);
  if (!deleted) {
    throw new AppError(404, 'Expense not found');
  }
}
