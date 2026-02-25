import express from 'express';
import {
  getDrivers, getDriver, createDriver, updateDriver, deleteDriver,
  markAttendance, getLicenseAlerts
} from '../controllers/driverController.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/alerts/license', protect, getLicenseAlerts);

router.route('/')
  .get(protect, getDrivers)
  .post(protect, authorize('admin', 'manager'), upload.single('photo'), createDriver);

router.route('/:id')
  .get(protect, getDriver)
  .put(protect, authorize('admin', 'manager'), upload.single('photo'), updateDriver)
  .delete(protect, authorize('admin'), deleteDriver);

router.post('/:id/attendance', protect, authorize('admin', 'manager'), markAttendance);

export default router;
