import { Restaurant } from './restaurant.model.js';
import { AppError } from '../../utils/AppError.js';

export async function getCurrentRestaurant(tenantId) {
  const restaurant = await Restaurant.findById(tenantId);
  if (!restaurant) {
    throw new AppError('Restaurant not found', 404, 'RESTAURANT_NOT_FOUND');
  }
  return restaurant.toJSON();
}

export async function updateCurrentRestaurant(tenantId, updates) {
  const restaurant = await Restaurant.findByIdAndUpdate(
    tenantId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404, 'RESTAURANT_NOT_FOUND');
  }

  return restaurant.toJSON();
}
