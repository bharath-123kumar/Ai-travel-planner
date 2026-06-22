export interface IUser {
  id: string;
  name: string;
  email: string;
}

export interface IActivity {
  _id?: string;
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
  _id?: string;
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

export interface ITrip {
  _id: string;
  destination: string;
  durationDays: number;
  budgetTier: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: IDayPlan[];
  estimatedBudget: IEstimatedBudget;
  hotels: IHotel[];
  packingList: IPackingItem[];
  riskAdvisor?: IRiskAdvisor;
  createdAt: string;
}

export interface AuthState {
  user: IUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
