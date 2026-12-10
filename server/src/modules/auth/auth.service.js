import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Restaurant } from '../restaurants/restaurant.model.js';
import { User } from '../staff/user.model.js';
import { AppError } from '../../utils/AppError.js';
import { signAccessToken } from '../../utils/jwt.js';
import { ROLES } from './roles.js';

const BCRYPT_ROUNDS = 10;

function toSlugBase(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'restaurant';
}

async function generateUniqueSlug(restaurantName) {
  const base = toSlugBase(restaurantName);
  const existing = await Restaurant.exists({ slug: base });
  if (!existing) {
    return base;
  }

  for (let i = 0; i < 5; i += 1) {
    const suffix = crypto.randomBytes(2).toString('hex');
    const candidate = `${base}-${suffix}`;
    const taken = await Restaurant.exists({ slug: candidate });
    if (!taken) {
      return candidate;
    }
  }

  return `${base}-${Date.now().toString(36)}`;
}

export async function registerRestaurantOwner(payload) {
  const { restaurantName, ownerName, email, password, phone, address, currency } = payload;

  const slug = await generateUniqueSlug(restaurantName);
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const restaurant = await Restaurant.create({
    name: restaurantName,
    slug,
    email,
    phone,
    address,
    currency,
  });

  let owner;
  try {
    owner = await User.create({
      restaurantId: restaurant._id,
      name: ownerName,
      email,
      passwordHash,
      role: ROLES.OWNER,
      isActive: true,
    });
  } catch (error) {
    await Restaurant.deleteOne({ _id: restaurant._id });
    throw error;
  }

  const token = signAccessToken(owner);

  return {
    user: owner.toJSON(),
    restaurant: restaurant.toJSON(),
    token,
  };
}

export async function loginUser({ email, password, restaurantSlug }) {
  let user = null;
  let restaurant = null;

  if (restaurantSlug) {
    restaurant = await Restaurant.findOne({ slug: restaurantSlug });
    if (!restaurant) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }
    user = await User.findOne({ restaurantId: restaurant._id, email }).select('+passwordHash');
  } else {
    const matches = await User.find({ email }).limit(2).select('+passwordHash');
    if (matches.length > 1) {
      throw new AppError(
        'Multiple restaurants found for this email. Provide restaurantSlug to sign in.',
        409,
        'RESTAURANT_SLUG_REQUIRED'
      );
    }
    user = matches[0] || null;
    if (user) {
      restaurant = await Restaurant.findById(user.restaurantId);
    }
  }

  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact your restaurant owner.', 403, 'USER_INACTIVE');
  }

  if (!restaurant || !restaurant.isActive) {
    throw new AppError('This restaurant account is currently inactive.', 403, 'RESTAURANT_INACTIVE');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken(user);

  return {
    user: user.toJSON(),
    restaurant: restaurant.toJSON(),
    token,
  };
}

export async function getCurrentProfile(userId, tenantId) {
  const [user, restaurant] = await Promise.all([
    User.findOne({ _id: userId, restaurantId: tenantId }),
    Restaurant.findById(tenantId),
  ]);

  if (!user || !restaurant) {
    throw new AppError('Profile not found', 404, 'NOT_FOUND');
  }

  return {
    user: user.toJSON(),
    restaurant: restaurant.toJSON(),
  };
}
