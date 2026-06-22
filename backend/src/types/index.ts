import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  comparePassword(password: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IActivity {
  _id?: any;
  id?: string; // Client side ID if needed
  title: string;
  description: string;
  estimatedCost: number;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
}

export interface IDayPlan {
  dayNumber: number;
  activities: IActivity[];
}

export interface IEstimatedBudget {
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  total: number;
}

export interface IHotel {
  name: string;
  rating: number;
  pricePerNight: number;
  category: 'Budget' | 'Mid-range' | 'Luxury';
}

export interface IPackingItem {
  item: string;
  category: string;
  isPacked: boolean;
}

export interface IRiskAdvisor {
  safetyTips: string[];
  scamAwareness: string[];
  weatherWarnings: string[];
  healthPrecautions: string[];
  localEtiquette: string[];
}

export interface ITrip extends Document {
  userId: Types.ObjectId;
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: IDayPlan[];
  estimatedBudget: IEstimatedBudget;
  hotels: IHotel[];
  packingList: IPackingItem[];
  riskAdvisor?: IRiskAdvisor;
  createdAt: Date;
  updatedAt: Date;
}
