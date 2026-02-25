import express from 'express';
import {
  getFuelLogs, createFuelLog, updateFuelLog, deleteFuelLog,
  getFuelStats, getFuelPrediction
} from '../controllers/fuelLogController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats/overview', protect, getFuelStats);
router.get('/predict/:vehicleId', protect, getFuelPrediction);

router.route('/')
  .get(protect, getFuelLogs)
  .post(protect, authorize('admin', 'manager', 'driver'), createFuelLog);

router.route('/:id')
  .put(protect, authorize('admin', 'manager'), updateFuelLog)
  .delete(protect, authorize('admin'), deleteFuelLog);

export default router;
