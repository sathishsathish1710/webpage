import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import { calculateEstimatedPrice } from '../utils/helpers.js';

// @desc    Get all bookings
// @route   GET /api/bookings
export const getBookings = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) query.clientName = { $regex: search, $options: 'i' };

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('vehicle', 'vehicleNumber modelName')
      .populate('driver', 'name phone')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / limit),
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicle', 'vehicleNumber modelName loadCapacity')
      .populate('driver', 'name phone licenseNumber');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Create booking
// @route   POST /api/bookings
export const createBooking = async (req, res, next) => {
  try {
    const { distance, loadWeight, loadType } = req.body;
    if (distance && loadWeight && loadType) {
      req.body.estimatedPrice = calculateEstimatedPrice(distance, loadWeight, loadType);
    }
    req.body.createdBy = req.user?.id;
    const booking = await Booking.create(req.body);
    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking
// @route   PUT /api/bookings/:id
export const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve booking
// @route   PUT /api/bookings/:id/approve
export const approveBooking = async (req, res, next) => {
  try {
    const { vehicleId, driverId } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = 'Approved';
    if (vehicleId) {
      booking.vehicle = vehicleId;
      await Vehicle.findByIdAndUpdate(vehicleId, { status: 'On Trip' });
    }
    if (driverId) booking.driver = driverId;

    await booking.save();
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trip status
// @route   PUT /api/bookings/:id/status
export const updateTripStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = status;
    if (status === 'In Transit') booking.tripStartTime = new Date();
    if (status === 'Delivered') {
      booking.tripEndTime = new Date();
      if (booking.vehicle) {
        await Vehicle.findByIdAndUpdate(booking.vehicle, {
          status: 'Available',
          $inc: { totalTrips: 1, totalKm: booking.distance || 0 }
        });
      }
    }

    await booking.save();
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
export const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking stats
// @route   GET /api/bookings/stats/overview
export const getBookingStats = async (req, res, next) => {
  try {
    const total = await Booking.countDocuments();
    const pending = await Booking.countDocuments({ status: 'Pending' });
    const active = await Booking.countDocuments({ status: { $in: ['Approved', 'In Transit'] } });
    const delivered = await Booking.countDocuments({ status: 'Delivered' });

    const monthlyRevenue = await Booking.aggregate([
      { $match: { status: 'Delivered' } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          revenue: { $sum: '$finalPrice' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: { total, pending, active, delivered, monthlyRevenue }
    });
  } catch (error) {
    next(error);
  }
};
