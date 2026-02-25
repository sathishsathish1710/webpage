import express from 'express';
import {
  getBookings, getBooking, createBooking, updateBooking, deleteBooking,
  approveBooking, updateTripStatus, getBookingStats
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats/overview', protect, getBookingStats);

router.route('/')
  .get(protect, getBookings)
  .post(protect, createBooking);

router.route('/:id')
  .get(protect, getBooking)
  .put(protect, authorize('admin', 'manager'), updateBooking)
  .delete(protect, authorize('admin'), deleteBooking);

router.put('/:id/approve', protect, authorize('admin', 'manager'), approveBooking);
router.put('/:id/status', protect, authorize('admin', 'manager', 'driver'), updateTripStatus);

export default router;
