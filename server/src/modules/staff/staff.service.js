import bcrypt from 'bcryptjs';
import { AppError } from '../../utils/AppError.js';
import { withTenant } from '../../utils/tenantScope.js';
import { ROLES } from '../auth/roles.js';
import { User } from './user.model.js';

const BCRYPT_ROUNDS = 10;

export async function listStaff(tenantId) {
  const users = await User.find(withTenant(tenantId)).sort({ createdAt: -1 });
  return users.map((u) => u.toJSON());
}

export async function createStaff(tenantId, actorRole, payload) {
  const { name, email, password, role } = payload;

  if (role === ROLES.ADMIN && actorRole !== ROLES.OWNER) {
    throw new AppError('Only the restaurant owner can create Admin accounts', 403, 'FORBIDDEN');
  }

  const existing = await User.findOne(withTenant(tenantId, { email }));
  if (existing) {
    throw new AppError('A staff member with this email already exists in this restaurant', 409, 'DUPLICATE_EMAIL');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const staff = await User.create({
    restaurantId: tenantId,
    name,
    email,
    passwordHash,
    role,
    isActive: true,
  });

  return staff.toJSON();
}

export async function updateStaff(tenantId, actorUser, staffId, updates) {
  const target = await User.findOne(withTenant(tenantId, { _id: staffId }));
  if (!target) {
    throw new AppError('Staff member not found', 404, 'STAFF_NOT_FOUND');
  }

  if (target.role === ROLES.OWNER) {
    throw new AppError('Owner account cannot be modified via staff management', 403, 'FORBIDDEN');
  }

  if (String(target._id) === String(actorUser.id) && updates.isActive === false) {
    throw new AppError('You cannot deactivate your own account', 400, 'INVALID_OPERATION');
  }

  if (
    (target.role === ROLES.ADMIN || updates.role === ROLES.ADMIN) &&
    actorUser.role !== ROLES.OWNER
  ) {
    throw new AppError('Only the restaurant owner can manage Admin accounts', 403, 'FORBIDDEN');
  }

  if (updates.name !== undefined) target.name = updates.name;
  if (updates.role !== undefined) target.role = updates.role;
  if (updates.isActive !== undefined) target.isActive = updates.isActive;

  await target.save();
  return target.toJSON();
}

export async function deleteStaff(tenantId, actorUser, staffId) {
  const target = await User.findOne(withTenant(tenantId, { _id: staffId }));
  if (!target) {
    throw new AppError('Staff member not found', 404, 'STAFF_NOT_FOUND');
  }

  if (target.role === ROLES.OWNER) {
    throw new AppError('Owner account cannot be deleted', 403, 'FORBIDDEN');
  }

  if (String(target._id) === String(actorUser.id)) {
    throw new AppError('You cannot delete your own account', 400, 'INVALID_OPERATION');
  }

  if (target.role === ROLES.ADMIN && actorUser.role !== ROLES.OWNER) {
    throw new AppError('Only the restaurant owner can delete Admin accounts', 403, 'FORBIDDEN');
  }

  await User.deleteOne(withTenant(tenantId, { _id: staffId }));
  return { deletedId: String(staffId) };
}
