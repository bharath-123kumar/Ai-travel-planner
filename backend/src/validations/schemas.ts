import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const tripCreateSchema = z.object({
  destination: z.string().min(1, 'Destination is required'),
  durationDays: z.number().int().min(1, 'Duration must be at least 1 day').max(14, 'Max duration is 14 days'),
  budgetTier: z.enum(['Low', 'Medium', 'High']),
  interests: z.array(z.string()).min(1, 'Please select at least one interest')
});

export const activitySchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  estimatedCost: z.number().nonnegative('Cost cannot be negative'),
  timeOfDay: z.enum(['Morning', 'Afternoon', 'Evening'])
});

export const dayRegenerationSchema = z.object({
  dayNumber: z.number().int().min(1),
  prompt: z.string().min(1, 'Prompt is required')
});
