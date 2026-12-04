/**
 * An expected, "operational" error with an HTTP status code.
 * Services throw it without knowing anything about Express;
 * the error handler turns it into a JSON response.
 */
export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
