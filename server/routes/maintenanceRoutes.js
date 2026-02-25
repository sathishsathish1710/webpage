import express from 'express';
import {
  getMaintenanceRecords, getMaintenanceRecord, createMaintenance,
  updateMaintenance, deleteMaintenance, getUpcomingAlerts, getMaintenanceCosts
} from '../controllers/maintenanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/alerts/upcoming', protect, getUpcomingAlerts);
router.get('/stats/costs', protect, getMaintenanceCosts);

router.route('/')
  .get(protect, getMaintenanceRecords)
  .post(protect, authorize('admin', 'manager'), createMaintenance);

router.route('/:id')
  .get(protect, getMaintenanceRecord)
  .put(protect, authorize('admin', 'manager'), updateMaintenance)
  .delete(protect, authorize('admin'), deleteMaintenance);

export default router;
