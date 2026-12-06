import { z } from 'zod';

const USERNAME_PATTERN = /^[a-zA-Z0-9._]+$/;
const NAME_PATTERN = /^[a-zA-Z][a-zA-Z' -]*$/;

const username = z
  .string()
  .trim()
  .min(1, 'Username is required')
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .regex(USERNAME_PATTERN, 'Only letters, numbers, dots and underscores');

export const loginSchema = z.object({
  username,
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

const personName = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(40, `${label} must be at most 40 characters`)
    .regex(NAME_PATTERN, `${label} can only contain letters`);

export const registerSchema = z
  .object({
    firstName: personName('First name'),
    lastName: personName('Last name'),
    username,
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Password must contain a letter')
      .regex(/[0-9]/, 'Password must contain a number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
