"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Trip = void 0;
const mongoose_1 = require("mongoose");
const activitySchema = new mongoose_1.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    estimatedCost: { type: Number, required: true, default: 0 },
    timeOfDay: { type: String, enum: ['Morning', 'Afternoon', 'Evening'], required: true }
});
const dayPlanSchema = new mongoose_1.Schema({
    dayNumber: { type: Number, required: true },
    activities: [activitySchema]
});
const budgetSchema = new mongoose_1.Schema({
    transport: { type: Number, required: true, default: 0 },
    accommodation: { type: Number, required: true, default: 0 },
    food: { type: Number, required: true, default: 0 },
    activities: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true, default: 0 }
});
const hotelSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    pricePerNight: { type: Number, required: true },
    category: { type: String, enum: ['Budget', 'Mid-range', 'Luxury'], required: true }
});
const packingItemSchema = new mongoose_1.Schema({
    item: { type: String, required: true },
    category: { type: String, required: true },
    isPacked: { type: Boolean, required: true, default: false }
});
const riskAdvisorSchema = new mongoose_1.Schema({
    safetyTips: [{ type: String }],
    scamAwareness: [{ type: String }],
    weatherWarnings: [{ type: String }],
    healthPrecautions: [{ type: String }],
    localEtiquette: [{ type: String }]
});
const tripSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    destination: { type: String, required: true, trim: true },
    durationDays: { type: Number, required: true, min: 1 },
    budgetTier: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    interests: [{ type: String }],
    itinerary: [dayPlanSchema],
    estimatedBudget: budgetSchema,
    hotels: [hotelSchema],
    packingList: [packingItemSchema],
    riskAdvisor: riskAdvisorSchema
}, {
    timestamps: true
});
exports.Trip = (0, mongoose_1.model)('Trip', tripSchema);
