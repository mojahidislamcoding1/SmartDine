import { AppError } from '../utils/AppError.js';

/**
 * Enforces strict multi-tenant isolation using the authenticated user's restaurantId.
 * Rejects any attempt to spoof or override restaurantId via body, query, or params.
 */
export function requireTenantContext(req, _res, next) {
  const tenantId = req.user?.restaurantId;
  if (!tenantId) {
    return next(new AppError('Tenant context is missing from authenticated session', 403, 'TENANT_CONTEXT_MISSING'));
  }

  const candidates = [
    req.body?.restaurantId,
    req.query?.restaurantId,
    req.params?.restaurantId,
  ].filter((val) => val !== undefined && val !== null && val !== '');

  for (const candidate of candidates) {
    if (String(candidate) !== String(tenantId)) {
      return next(
        new AppError(
          'Cross-tenant access denied: restaurantId cannot be overridden',
          403,
          'TENANT_ISOLATION_VIOLATION'
        )
      );
    }
  }

  req.tenantId = tenantId;
  return next();
}
