"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dayRegenerationSchema = exports.activitySchema = exports.tripCreateSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters')
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required')
});
exports.tripCreateSchema = zod_1.z.object({
    destination: zod_1.z.string().min(1, 'Destination is required'),
    durationDays: zod_1.z.number().int().min(1, 'Duration must be at least 1 day').max(14, 'Max duration is 14 days'),
    budgetTier: zod_1.z.enum(['Low', 'Medium', 'High']),
    interests: zod_1.z.array(zod_1.z.string()).min(1, 'Please select at least one interest')
});
exports.activitySchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Title is required'),
    description: zod_1.z.string().min(1, 'Description is required'),
    estimatedCost: zod_1.z.number().nonnegative('Cost cannot be negative'),
    timeOfDay: zod_1.z.enum(['Morning', 'Afternoon', 'Evening'])
});
exports.dayRegenerationSchema = zod_1.z.object({
    dayNumber: zod_1.z.number().int().min(1),
    prompt: zod_1.z.string().min(1, 'Prompt is required')
});
