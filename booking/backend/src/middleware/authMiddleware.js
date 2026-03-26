import { verifyToken } from '../utils/jwtHelper.js';
import { sendError } from '../utils/responseHelper.js';

/**
 * Authenticate user from JWT token
 */
export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'No token provided', 401);
    }

    const token = authHeader.substring(7);

    const decoded = verifyToken(token);
    
    // Normalize id from different old token formats if necessary
    if (decoded && !decoded.id && decoded.userId) {
      decoded.id = decoded.userId;
    }
    
    if (!decoded || !decoded.id) {
       return sendError(res, 'Invalid token: missing user ID', 401);
    }
    
    req.user = decoded;

    next();
  } catch (error) {
    return sendError(res, 'Invalid or expired token', 401);
  }
};

/**
 * Authorize user based on roles
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Insufficient permissions', 403);
    }

    next();
  };
};

/**
 * Optional authentication (attach user if token exists, but don't require it)
 */
export const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      if (decoded && !decoded.id && decoded.userId) {
        decoded.id = decoded.userId;
      }
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};
