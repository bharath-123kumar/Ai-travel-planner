import api from '../lib/api';
import { ITrip, IActivity } from '../types';

export const tripService = {
  getTrips: async (): Promise<ITrip[]> => {
    const response = await api.get('/trips');
    return response.data;
  },

  getTrip: async (id: string): Promise<ITrip> => {
    const response = await api.get(`/trips/${id}`);
    return response.data;
  },

  createTrip: async (data: {
    destination: string;
    durationDays: number;
    budgetTier: 'Low' | 'Medium' | 'High';
    interests: string[];
  }): Promise<ITrip> => {
    const response = await api.post('/trips', data);
    return response.data;
  },

  updateTrip: async (id: string, updates: Partial<ITrip>): Promise<ITrip> => {
    const response = await api.put(`/trips/${id}`, updates);
    return response.data;
  },

  deleteTrip: async (id: string): Promise<void> => {
    await api.delete(`/trips/${id}`);
  },

  addActivity: async (
    tripId: string,
    dayNumber: number,
    activity: Omit<IActivity, '_id'>
  ): Promise<ITrip> => {
    const response = await api.post(`/trips/${tripId}/activity`, {
      dayNumber,
      activity,
    });
    return response.data;
  },

  removeActivity: async (tripId: string, activityId: string): Promise<ITrip> => {
    const response = await api.delete(`/trips/${tripId}/activity/${activityId}`);
    return response.data;
  },

  regenerateDay: async (
    tripId: string,
    dayNumber: number,
    prompt: string
  ): Promise<ITrip> => {
    const response = await api.post(`/trips/${tripId}/regenerate-day`, {
      dayNumber,
      prompt,
    });
    return response.data;
  },
};
