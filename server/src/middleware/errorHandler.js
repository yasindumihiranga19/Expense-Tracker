import { AppError } from '../utils/AppError.js';

/**
 * The single place where errors become HTTP responses.
 * Every error response has the same shape: { error: { message, details? } }.
 * Unexpected errors are logged in full but the client only sees a generic
 * message, so internals (SQL, stack traces) never leak.
 */
// eslint-disable-next-line no-unused-vars -- Express needs 4 arguments to treat this as an error handler
export function errorHandler(err, req, res, next) {
  // Malformed JSON body sent by the client
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body must be valid JSON' } });
  }

  if (err instanceof AppError) {
    const body = { message: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.statusCode).json({ error: body });
  }

  console.error(err);
  return res.status(500).json({ error: { message: 'Something went wrong. Please try again.' } });
}
