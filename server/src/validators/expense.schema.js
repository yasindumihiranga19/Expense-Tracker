import { z } from 'zod';
import { CATEGORIES } from '../constants/categories.js';

/** Rules for creating an expense. The client applies the same rules for fast feedback. */
export const createExpenseSchema = z.object({
  title: z
    .string({ message: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or less'),
  amount: z.coerce
    .number({ message: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .max(9_999_999_999.99, 'Amount is too large')
    // Checked as text because floating-point maths can't test decimals reliably.
    .refine((n) => /^\d+(\.\d{1,2})?$/.test(String(n)), 'Use at most 2 decimal places'),
  category: z.enum(CATEGORIES, { message: 'Choose a valid category' }),
});

/** Route parameter :id must be a positive integer. */
export const idParamSchema = z.object({
  id: z.coerce.number({ message: 'Invalid expense id' }).int('Invalid expense id').positive('Invalid expense id'),
});
