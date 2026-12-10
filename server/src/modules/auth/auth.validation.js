import { z } from 'zod';

export const registerSchema = {
  body: z.object({
    restaurantName: z
      .string({ error: 'Restaurant name is required' })
      .trim()
      .min(2, 'Restaurant name must be at least 2 characters')
      .max(120, 'Restaurant name cannot exceed 120 characters'),
    ownerName: z
      .string({ error: 'Owner name is required' })
      .trim()
      .min(2, 'Owner name must be at least 2 characters')
      .max(100, 'Owner name cannot exceed 100 characters'),
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address')
      .transform((val) => val.toLowerCase()),
    password: z
      .string({ error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password cannot exceed 128 characters')
      .regex(/[A-Za-z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    phone: z.string().trim().max(30).optional().default(''),
    address: z.string().trim().max(250).optional().default(''),
    currency: z
      .string()
      .trim()
      .length(3, 'Currency must be a 3-letter ISO code (e.g., USD)')
      .transform((val) => val.toUpperCase())
      .optional()
      .default('USD'),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z
      .string({ error: 'Email is required' })
      .trim()
      .email('Please provide a valid email address')
      .transform((val) => val.toLowerCase()),
    password: z
      .string({ error: 'Password is required' })
      .min(1, 'Password is required'),
    restaurantSlug: z
      .string()
      .trim()
      .toLowerCase()
      .optional()
      .transform((val) => (val === '' ? undefined : val)),
  }),
};
