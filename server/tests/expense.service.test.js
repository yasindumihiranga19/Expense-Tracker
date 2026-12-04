import { describe, it, expect, vi, beforeEach } from 'vitest';

// Replace the real repository with mocks: these tests check business rules only.
vi.mock('../src/repositories/expense.repository.js', () => ({
  findAll: vi.fn(),
  getTotal: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
}));

const repo = await import('../src/repositories/expense.repository.js');
const service = await import('../src/services/expense.service.js');

describe('expense.service', () => {
  beforeEach(() => vi.clearAllMocks());

  it('listExpenses returns the expenses together with the total', async () => {
    const expenses = [{ id: 1, title: 'Lunch', amount: 12.5, category: 'Food' }];
    repo.findAll.mockResolvedValue(expenses);
    repo.getTotal.mockResolvedValue(12.5);

    await expect(service.listExpenses()).resolves.toEqual({ expenses, total: 12.5 });
  });

  it('addExpense passes the validated input to the repository', async () => {
    const input = { title: 'Bus', amount: 2, category: 'Transport' };
    repo.create.mockResolvedValue({ id: 2, ...input });

    await expect(service.addExpense(input)).resolves.toMatchObject({ id: 2, title: 'Bus' });
    expect(repo.create).toHaveBeenCalledWith(input);
  });

  it('deleteExpense resolves when the expense existed', async () => {
    repo.remove.mockResolvedValue(true);
    await expect(service.deleteExpense(1)).resolves.toBeUndefined();
  });

  it('deleteExpense throws a 404 AppError when the expense does not exist', async () => {
    repo.remove.mockResolvedValue(false);
    await expect(service.deleteExpense(999)).rejects.toMatchObject({
      statusCode: 404,
      message: 'Expense not found',
    });
  });
});
