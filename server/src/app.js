import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { expenseRouter } from './routes/expense.routes.js';
import { getCategories } from './controllers/expense.controller.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Builds the Express app without starting it, so tests can import it
 * and send requests with Supertest without opening a real port.
 */
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/api/categories', getCategories);
  app.use('/api/expenses', expenseRouter);

  // Order matters: these two must come after all routes.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
