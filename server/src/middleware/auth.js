import { Restaurant } from '../modules/restaurants/restaurant.model.js';
import { User } from '../modules/staff/user.model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';

/**
 * Verifies Bearer JWT, ensures user and tenant restaurant exist and are active,
 * and attaches req.user and req.restaurant.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Provide a Bearer token.', 401, 'UNAUTHORIZED');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is empty', 401, 'UNAUTHORIZED');
  }

  const decoded = verifyAccessToken(token);
  if (!decoded?.sub || !decoded?.restaurantId) {
    throw new AppError('Malformed authentication token payload', 401, 'INVALID_TOKEN');
  }

  const [user, restaurant] = await Promise.all([
    User.findById(decoded.sub),
    Restaurant.findById(decoded.restaurantId),
  ]);

  if (!user || !user.isActive) {
    throw new AppError('User account not found or inactive', 401, 'USER_INACTIVE');
  }

  if (!restaurant || !restaurant.isActive) {
    throw new AppError('Restaurant account not found or inactive', 403, 'RESTAURANT_INACTIVE');
  }

  if (String(user.restaurantId) !== String(restaurant._id)) {
    throw new AppError('Token tenant mismatch', 403, 'TENANT_ISOLATION_VIOLATION');
  }

  req.user = {
    id: String(user._id),
    restaurantId: String(user.restaurantId),
    name: user.name,
    email: user.email,
    role: user.role,
  };

  req.restaurant = {
    id: String(restaurant._id),
    name: restaurant.name,
    slug: restaurant.slug,
    currency: restaurant.currency,
    subscriptionStatus: restaurant.subscriptionStatus,
  };

  next();
});
