import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getCurrentProfile, loginUser, registerRestaurantOwner } from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerRestaurantOwner(req.body);
  res.status(201).json(new ApiResponse(201, result, 'Restaurant and owner registered successfully'));
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  res.status(200).json(new ApiResponse(200, result, 'Logged in successfully'));
});

export const me = asyncHandler(async (req, res) => {
  const profile = await getCurrentProfile(req.user.id, req.tenantId);
  res.status(200).json(new ApiResponse(200, profile, 'Profile retrieved successfully'));
});
