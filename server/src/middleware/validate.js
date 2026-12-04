import { AppError } from '../utils/AppError.js';

/**
 * Builds a middleware that validates one part of the request (body, params...)
 * against a zod schema. On success the parsed, clean data replaces the original.
 *
 *   router.post('/', validate(createExpenseSchema), controller.createExpense)
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      throw new AppError(400, 'Validation failed', details);
    }
    // In Express 5 req.query is read-only, so only body and params are replaced.
    req[source] = result.data;
    next();
  };
}
