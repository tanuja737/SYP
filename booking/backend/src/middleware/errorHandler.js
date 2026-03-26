import { sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

/**
 * Global error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  const isDev = (process.env.NODE_ENV || 'development') === 'development';

  logger.error('Unhandled error', {
    method: req.method,
    path: req.originalUrl,
    name: err?.name,
    message: err?.message,
    code: err?.code,
    stack: isDev ? err?.stack : undefined,
  });

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return sendError(res, 'Validation error', 400, err.errors);
  }

  if (err.name === 'UnauthorizedError') {
    return sendError(res, 'Unauthorized access', 401);
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, 'Duplicate entry', 409);
  }

  // Default error response
  const statusCode = err.statusCode || 500;
  const message = err?.message || 'Internal server error';

  // Prevent leaking internal details on 5xx in production.
  const safeMessage = statusCode >= 500 && !isDev ? 'Internal server error' : message;

  return sendError(res, safeMessage, statusCode);
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, res) => {
  return sendError(res, `Route ${req.originalUrl} not found`, 404);
};
