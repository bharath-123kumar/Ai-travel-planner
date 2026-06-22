"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.regenerateDay = exports.removeActivity = exports.addActivity = exports.deleteTrip = exports.updateTrip = exports.getTripById = exports.getTrips = exports.createTrip = void 0;
const Trip_1 = require("../models/Trip");
const schemas_1 = require("../validations/schemas");
const gemini_1 = require("../services/gemini");
const mongoose_1 = require("mongoose");
// Helper to recalculate total budget
const recalculateBudget = (trip) => {
    let activitiesCost = 0;
    trip.itinerary.forEach((day) => {
        day.activities.forEach((act) => {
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
const createTrip = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const validatedData = schemas_1.tripCreateSchema.parse(req.body);
        const userId = req.user.id;
        // Call Gemini to generate the full travel itinerary
        const aiData = await (0, gemini_1.generateTripData)(validatedData.destination, validatedData.durationDays, validatedData.budgetTier, validatedData.interests);
        // Save trip
        const trip = await Trip_1.Trip.create({
            userId: new mongoose_1.Types.ObjectId(userId),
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
    }
    catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ message: error.errors[0].message });
        }
        return next(error);
    }
};
exports.createTrip = createTrip;
const getTrips = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const trips = await Trip_1.Trip.find({ userId: req.user.id }).sort({ createdAt: -1 });
        return res.status(200).json(trips);
    }
    catch (error) {
        return next(error);
    }
};
exports.getTrips = getTrips;
const getTripById = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const trip = await Trip_1.Trip.findOne({ _id: req.params.id, userId: req.user.id });
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found or access denied' });
        }
        return res.status(200).json(trip);
    }
    catch (error) {
        return next(error);
    }
};
exports.getTripById = getTripById;
const updateTrip = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        // Standard updates (e.g., updating packing item state)
        const trip = await Trip_1.Trip.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, req.body, { new: true, runValidators: true });
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found or access denied' });
        }
        return res.status(200).json(trip);
    }
    catch (error) {
        return next(error);
    }
};
exports.updateTrip = updateTrip;
const deleteTrip = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const trip = await Trip_1.Trip.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found or access denied' });
        }
        return res.status(200).json({ message: 'Trip deleted successfully' });
    }
    catch (error) {
        return next(error);
    }
};
exports.deleteTrip = deleteTrip;
const addActivity = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const trip = await Trip_1.Trip.findOne({ _id: req.params.id, userId: req.user.id });
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found or access denied' });
        }
        const dayNumber = Number(req.body.dayNumber);
        const validatedActivity = schemas_1.activitySchema.parse(req.body.activity);
        const dayPlan = trip.itinerary.find((d) => d.dayNumber === dayNumber);
        if (!dayPlan) {
            return res.status(400).json({ message: `Day ${dayNumber} does not exist in this itinerary` });
        }
        dayPlan.activities.push(validatedActivity);
        recalculateBudget(trip);
        await trip.save();
        return res.status(200).json(trip);
    }
    catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ message: error.errors[0].message });
        }
        return next(error);
    }
};
exports.addActivity = addActivity;
const removeActivity = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const trip = await Trip_1.Trip.findOne({ _id: req.params.id, userId: req.user.id });
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found or access denied' });
        }
        const { activityId } = req.params;
        let removed = false;
        trip.itinerary.forEach((dayPlan) => {
            const initialLength = dayPlan.activities.length;
            dayPlan.activities = dayPlan.activities.filter((act) => act._id?.toString() !== activityId && act.id !== activityId);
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
    }
    catch (error) {
        return next(error);
    }
};
exports.removeActivity = removeActivity;
const regenerateDay = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const trip = await Trip_1.Trip.findOne({ _id: req.params.id, userId: req.user.id });
        if (!trip) {
            return res.status(404).json({ message: 'Trip not found or access denied' });
        }
        const validatedBody = schemas_1.dayRegenerationSchema.parse(req.body);
        const dayPlan = trip.itinerary.find((d) => d.dayNumber === validatedBody.dayNumber);
        if (!dayPlan) {
            return res.status(400).json({ message: `Day ${validatedBody.dayNumber} does not exist` });
        }
        const newActivities = await (0, gemini_1.regenerateDayPlanData)(trip.destination, trip.budgetTier, trip.interests, validatedBody.dayNumber, dayPlan.activities, validatedBody.prompt);
        dayPlan.activities = newActivities;
        recalculateBudget(trip);
        await trip.save();
        return res.status(200).json(trip);
    }
    catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({ message: error.errors[0].message });
        }
        return next(error);
    }
};
exports.regenerateDay = regenerateDay;
