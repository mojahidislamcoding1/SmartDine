import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './AppError.js';

function getSecret() {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured on the server', 500, 'JWT_CONFIG_ERROR');
  }
  return env.jwtSecret;
}

export function signAccessToken(user) {
  const payload = {
    sub: String(user._id || user.id),
    restaurantId: String(user.restaurantId),
    role: user.role,
  };

  return jwt.sign(payload, getSecret(), {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, getSecret());
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Authentication token has expired', 401, 'TOKEN_EXPIRED');
    }
    throw new AppError('Invalid authentication token', 401, 'INVALID_TOKEN');
  }
}
