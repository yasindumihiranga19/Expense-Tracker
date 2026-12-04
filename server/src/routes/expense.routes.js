import { Router } from 'express';
import * as controller from '../controllers/expense.controller.js';
import { validate } from '../middleware/validate.js';
import { createExpenseSchema, idParamSchema } from '../validators/expense.schema.js';

/** Routes only connect a URL + method to validation and a controller. No logic here. */
export const expenseRouter = Router();

expenseRouter.get('/', controller.getExpenses);
expenseRouter.post('/', validate(createExpenseSchema), controller.createExpense);
expenseRouter.delete('/:id', validate(idParamSchema, 'params'), controller.deleteExpense);
