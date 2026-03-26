import { validationResult } from 'express-validator';
import { sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

/**
 * Validate request based on validation schemas
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg
    }));

    logger.debug('Validation failed', {
      method: req.method,
      path: req.originalUrl,
      errors: formattedErrors,
      hasFiles: !!req.files,
    });
    return sendError(res, 'Validation failed', 400, formattedErrors);
  }

  next();
};
