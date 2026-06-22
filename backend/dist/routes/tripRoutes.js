"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const tripController_1 = require("../controllers/tripController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Protect all trip routes
router.use(auth_1.protect);
router.post('/', tripController_1.createTrip);
router.get('/', tripController_1.getTrips);
router.get('/:id', tripController_1.getTripById);
router.put('/:id', tripController_1.updateTrip);
router.delete('/:id', tripController_1.deleteTrip);
router.post('/:id/activity', tripController_1.addActivity);
router.delete('/:id/activity/:activityId', tripController_1.removeActivity);
router.post('/:id/regenerate-day', tripController_1.regenerateDay);
exports.default = router;
