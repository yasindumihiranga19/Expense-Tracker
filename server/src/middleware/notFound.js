import { AppError } from '../utils/AppError.js';

/** Any request that matched no route ends up here. */
export function notFound(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
