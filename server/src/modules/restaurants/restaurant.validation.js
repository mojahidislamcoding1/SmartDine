import { z } from 'zod';

export const updateCurrentRestaurantSchema = {
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      email: z
        .string()
        .trim()
        .email('Please provide a valid email address')
        .transform((val) => val.toLowerCase())
        .optional(),
      phone: z.string().trim().max(30).optional(),
      address: z.string().trim().max(250).optional(),
      currency: z
        .string()
        .trim()
        .length(3, 'Currency must be a 3-letter ISO code')
        .transform((val) => val.toUpperCase())
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
};
