import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getCurrentRestaurant, updateCurrentRestaurant } from './restaurant.service.js';

export const getCurrent = asyncHandler(async (req, res) => {
  const restaurant = await getCurrentRestaurant(req.tenantId);
  res.status(200).json(new ApiResponse(200, { restaurant }, 'Restaurant profile fetched'));
});

export const updateCurrent = asyncHandler(async (req, res) => {
  const restaurant = await updateCurrentRestaurant(req.tenantId, req.body);
  res.status(200).json(new ApiResponse(200, { restaurant }, 'Restaurant profile updated'));
});
