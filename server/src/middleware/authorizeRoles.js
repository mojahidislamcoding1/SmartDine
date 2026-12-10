import { AppError } from '../utils/AppError.js';

/**
 * Enforces Role-Based Access Control (RBAC) for protected endpoints.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied for role '${req.user.role}'. Allowed roles: ${allowedRoles.join(', ')}`,
          403,
          'FORBIDDEN'
        )
      );
    }

    return next();
  };
}
