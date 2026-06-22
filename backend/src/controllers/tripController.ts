import { Response, NextFunction } from 'express';
import { Trip } from '../models/Trip';
import { AuthRequest } from '../middleware/auth';
import { tripCreateSchema, activitySchema, dayRegenerationSchema } from '../validations/schemas';
import { generateTripData, regenerateDayPlanData } from '../services/gemini';
import { Types } from 'mongoose';

// Helper to recalculate total budget
const recalculateBudget = (trip: any) => {
  let activitiesCost = 0;
  trip.itinerary.forEach((day: any) => {
    day.activities.forEach((act: any) => {
      activitiesCost += act.estimatedCost || 0;
    });
  });
  
  trip.estimatedBudget.activities = activitiesCost;
  trip.estimatedBudget.total = 
    trip.estimatedBudget.transport + 
    trip.estimatedBudget.accommodation + 
    trip.estimatedBudget.food + 
    activitiesCost;
};

export const createTrip = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const validatedData = tripCreateSchema.parse(req.body);
    const userId = req.user.id;

    // Call Gemini to generate the full travel itinerary
    const aiData = await generateTripData(
      validatedData.destination,
      validatedData.durationDays,
      validatedData.budgetTier,
      validatedData.interests
    );

    // Save trip
    const trip = await Trip.create({
      userId: new Types.ObjectId(userId),
      destination: validatedData.destination,
      durationDays: validatedData.durationDays,
      budgetTier: validatedData.budgetTier,
      interests: validatedData.interests,
      itinerary: aiData.itinerary,
      estimatedBudget: aiData.estimatedBudget,
      hotels: aiData.hotels,
      packingList: aiData.packingList,
      riskAdvisor: aiData.riskAdvisor
    });

    return res.status(201).json(trip);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return next(error);
  }
};

export const getTrips = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const trips = await Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(trips);
  } catch (error) {
    return next(error);
  }
};

export const getTripById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    return res.status(200).json(trip);
  } catch (error) {
    return next(error);
  }
};

export const updateTrip = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Standard updates (e.g., updating packing item state)
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    return res.status(200).json(trip);
  } catch (error) {
    return next(error);
  }
};

export const deleteTrip = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    return res.status(200).json({ message: 'Trip deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

export const addActivity = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    const dayNumber = Number(req.body.dayNumber);
    const validatedActivity = activitySchema.parse(req.body.activity);

    const dayPlan = trip.itinerary.find((d) => d.dayNumber === dayNumber);
    if (!dayPlan) {
      return res.status(400).json({ message: `Day ${dayNumber} does not exist in this itinerary` });
    }

    dayPlan.activities.push(validatedActivity);
    recalculateBudget(trip);

    await trip.save();
    return res.status(200).json(trip);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return next(error);
  }
};

export const removeActivity = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    const { activityId } = req.params;

    let removed = false;
    trip.itinerary.forEach((dayPlan) => {
      const initialLength = dayPlan.activities.length;
      dayPlan.activities = dayPlan.activities.filter(
        (act) => act._id?.toString() !== activityId && (act as any).id !== activityId
      );
      if (dayPlan.activities.length < initialLength) {
        removed = true;
      }
    });

    if (!removed) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    recalculateBudget(trip);
    await trip.save();
    return res.status(200).json(trip);
  } catch (error) {
    return next(error);
  }
};

export const regenerateDay = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    const validatedBody = dayRegenerationSchema.parse(req.body);
    const dayPlan = trip.itinerary.find((d) => d.dayNumber === validatedBody.dayNumber);
    if (!dayPlan) {
      return res.status(400).json({ message: `Day ${validatedBody.dayNumber} does not exist` });
    }

    const newActivities = await regenerateDayPlanData(
      trip.destination,
      trip.budgetTier,
      trip.interests,
      validatedBody.dayNumber,
      dayPlan.activities as any[],
      validatedBody.prompt
    );

    dayPlan.activities = newActivities as any[];
    recalculateBudget(trip);

    await trip.save();
    return res.status(200).json(trip);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: error.errors[0].message });
    }
    return next(error);
  }
};
