import { Router } from 'express';
import {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  addActivity,
  removeActivity,
  regenerateDay,
} from '../controllers/tripController';
import { protect } from '../middleware/auth';

const router = Router();

// Protect all trip routes
router.use(protect as any);

router.post('/', createTrip as any);
router.get('/', getTrips as any);
router.get('/:id', getTripById as any);
router.put('/:id', updateTrip as any);
router.delete('/:id', deleteTrip as any);

router.post('/:id/activity', addActivity as any);
router.delete('/:id/activity/:activityId', removeActivity as any);

router.post('/:id/regenerate-day', regenerateDay as any);

export default router;
