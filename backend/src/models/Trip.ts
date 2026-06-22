import { Schema, model, Types } from 'mongoose';
import { ITrip, IDayPlan, IHotel, IPackingItem, IEstimatedBudget, IRiskAdvisor, IActivity } from '../types';

const activitySchema = new Schema<IActivity>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  estimatedCost: { type: Number, required: true, default: 0 },
  timeOfDay: { type: String, enum: ['Morning', 'Afternoon', 'Evening'], required: true }
});

const dayPlanSchema = new Schema<IDayPlan>({
  dayNumber: { type: Number, required: true },
  activities: [activitySchema]
});

const budgetSchema = new Schema<IEstimatedBudget>({
  transport: { type: Number, required: true, default: 0 },
  accommodation: { type: Number, required: true, default: 0 },
  food: { type: Number, required: true, default: 0 },
  activities: { type: Number, required: true, default: 0 },
  total: { type: Number, required: true, default: 0 }
});

const hotelSchema = new Schema<IHotel>({
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 0, max: 5 },
  pricePerNight: { type: Number, required: true },
  category: { type: String, enum: ['Budget', 'Mid-range', 'Luxury'], required: true }
});

const packingItemSchema = new Schema<IPackingItem>({
  item: { type: String, required: true },
  category: { type: String, required: true },
  isPacked: { type: Boolean, required: true, default: false }
});

const riskAdvisorSchema = new Schema<IRiskAdvisor>({
  safetyTips: [{ type: String }],
  scamAwareness: [{ type: String }],
  weatherWarnings: [{ type: String }],
  healthPrecautions: [{ type: String }],
  localEtiquette: [{ type: String }]
});

const tripSchema = new Schema<ITrip>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    destination: { type: String, required: true, trim: true },
    durationDays: { type: Number, required: true, min: 1 },
    budgetTier: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
    interests: [{ type: String }],
    itinerary: [dayPlanSchema],
    estimatedBudget: budgetSchema,
    hotels: [hotelSchema],
    packingList: [packingItemSchema],
    riskAdvisor: riskAdvisorSchema
  },
  {
    timestamps: true
  }
);

export const Trip = model<ITrip>('Trip', tripSchema);
