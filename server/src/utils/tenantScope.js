import { AppError } from './AppError.js';

/**
 * Ensures every tenant-owned database query filter is scoped by restaurantId.
 */
export function withTenant(tenantId, filter = {}) {
  if (!tenantId) {
    throw new AppError('Missing tenant context (restaurantId)', 403, 'TENANT_CONTEXT_MISSING');
  }
  return {
    ...filter,
    restaurantId: tenantId,
  };
}
