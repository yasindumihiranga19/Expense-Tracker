import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

// The repository is mocked so the tests need no database, but every other layer
// (routes, validation, controller, service, error handler) runs for real.
vi.mock('../src/repositories/expense.repository.js', () => ({
  findAll: vi.fn(),
  getTotal: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
}));

const repo = await import('../src/repositories/expense.repository.js');
const { createApp } = await import('../src/app.js');
const app = createApp();

describe('Expenses API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('GET /api/expenses returns the list and total', async () => {
    repo.findAll.mockResolvedValue([{ id: 1, title: 'Lunch', amount: 12.5, category: 'Food' }]);
    repo.getTotal.mockResolvedValue(12.5);

    const res = await request(app).get('/api/expenses');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(12.5);
    expect(res.body.data).toHaveLength(1);
  });

  it('POST /api/expenses creates an expense with trimmed values', async () => {
    repo.create.mockImplementation(async (input) => ({ id: 7, ...input }));

    const res = await request(app)
      .post('/api/expenses')
      .send({ title: '  Lunch  ', amount: '12.50', category: 'Food' });

    expect(res.status).toBe(201);
    expect(repo.create).toHaveBeenCalledWith({ title: 'Lunch', amount: 12.5, category: 'Food' });
    expect(res.body.data.id).toBe(7);
  });

  it('POST /api/expenses rejects invalid input with field details', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: '', amount: -5, category: 'Holidays' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Validation failed');
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'amount', 'category']));
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('POST /api/expenses rejects more than 2 decimal places', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: 'Coffee', amount: 1.234, category: 'Food' });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0]).toEqual({ field: 'amount', message: 'Use at most 2 decimal places' });
  });

  it('POST /api/expenses returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{"title":');

    expect(res.status).toBe(400);
  });

  it('DELETE /api/expenses/:id returns 204 when deleted', async () => {
    repo.remove.mockResolvedValue(true);

    const res = await request(app).delete('/api/expenses/3');

    expect(res.status).toBe(204);
    expect(repo.remove).toHaveBeenCalledWith(3);
  });

  it('DELETE /api/expenses/:id returns 404 when the expense does not exist', async () => {
    repo.remove.mockResolvedValue(false);

    const res = await request(app).delete('/api/expenses/999');

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Expense not found');
  });

  it('DELETE /api/expenses/:id returns 400 for a non-numeric id', async () => {
    const res = await request(app).delete('/api/expenses/abc');
    expect(res.status).toBe(400);
  });

  it('GET /api/categories returns the allowed categories', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body.data).toContain('Food');
  });

  it('unknown routes return a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/Route not found/);
  });

  it('unexpected errors return a generic 500 without internals', async () => {
    repo.findAll.mockRejectedValue(new Error('connection refused'));
    repo.getTotal.mockResolvedValue(0);
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app).get('/api/expenses');

    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toMatch(/connection refused/);
  });
});
