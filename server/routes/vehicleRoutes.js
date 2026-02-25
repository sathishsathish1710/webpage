import express from 'express';
import {
  getVehicles, getVehicle, createVehicle, updateVehicle, deleteVehicle,
  getVehicleStats, getExpiryAlerts
} from '../controllers/vehicleController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/stats/overview', protect, getVehicleStats);
router.get('/alerts/expiry', protect, getExpiryAlerts);

router.route('/')
  .get(protect, getVehicles)
  .post(protect, authorize('admin', 'manager'), upload.single('rcDocument'), createVehicle);

router.route('/:id')
  .get(protect, getVehicle)
  .put(protect, authorize('admin', 'manager'), upload.single('rcDocument'), updateVehicle)
  .delete(protect, authorize('admin'), deleteVehicle);

export default router;
