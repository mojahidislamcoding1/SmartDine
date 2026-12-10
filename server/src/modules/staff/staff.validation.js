import mongoose from 'mongoose';
import { z } from 'zod';
import { STAFF_CREATABLE_ROLES } from '../auth/roles.js';

const objectIdString = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid staff ID format');

export const staffIdParamSchema = {
  params: z.object({
    id: objectIdString,
  }),
};

export const createStaffSchema = {
  body: z.object({
    name: z
      .string({ error: 'Name is required' })
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name cannot exceed 100 characters'),
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address')
      .transform((val) => val.toLowerCase()),
    password: z
      .string({ error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    role: z.enum(STAFF_CREATABLE_ROLES, {
      error: `Role must be one of: ${STAFF_CREATABLE_ROLES.join(', ')}`,
    }),
  }),
};

export const updateStaffSchema = {
  params: z.object({
    id: objectIdString,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      role: z.enum(STAFF_CREATABLE_ROLES).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field (name, role, isActive) must be provided',
    }),
};
