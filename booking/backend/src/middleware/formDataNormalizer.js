/**
 * Normalize FormData fields for validation
 * Converts string values to appropriate types when coming from FormData
 */
export const normalizeFormData = (req, res, next) => {
  // Only normalize if we have form body (from FormData via urlencoded/multipart)
  if (req.body) {
    // Convert price to number
    if (req.body.price) {
      req.body.price = parseFloat(req.body.price);
    }

    // Parse facilities array from facilities[] format
    if (req.body['facilities[]']) {
      req.body.facilities = Array.isArray(req.body['facilities[]'])
        ? req.body['facilities[]']
        : [req.body['facilities[]']];
      delete req.body['facilities[]'];
    }
  }

  next();
};
