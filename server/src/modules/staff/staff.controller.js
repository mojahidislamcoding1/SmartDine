import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createStaff, deleteStaff, listStaff, updateStaff } from './staff.service.js';

export const getStaffList = asyncHandler(async (req, res) => {
  const staff = await listStaff(req.tenantId);
  res.status(200).json(new ApiResponse(200, { staff }, 'Staff list retrieved'));
});

export const addStaffMember = asyncHandler(async (req, res) => {
  const member = await createStaff(req.tenantId, req.user.role, req.body);
  res.status(201).json(new ApiResponse(201, { member }, 'Staff member created'));
});

export const editStaffMember = asyncHandler(async (req, res) => {
  const member = await updateStaff(req.tenantId, req.user, req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, { member }, 'Staff member updated'));
});

export const removeStaffMember = asyncHandler(async (req, res) => {
  const result = await deleteStaff(req.tenantId, req.user, req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Staff member removed'));
});
