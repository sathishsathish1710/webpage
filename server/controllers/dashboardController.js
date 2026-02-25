import Vehicle from '../models/Vehicle.js';
import Booking from '../models/Booking.js';
import Invoice from '../models/Invoice.js';
import Maintenance from '../models/Maintenance.js';
import FuelLog from '../models/FuelLog.js';
import Driver from '../models/Driver.js';

// @desc    Get dashboard overview
// @route   GET /api/dashboard
export const getDashboard = async (req, res, next) => {
  try {
    // Vehicle stats
    const totalVehicles = await Vehicle.countDocuments();
    const availableVehicles = await Vehicle.countDocuments({ status: 'Available' });
    const onTripVehicles = await Vehicle.countDocuments({ status: 'On Trip' });

    // Driver stats
    const totalDrivers = await Driver.countDocuments({ isActive: true });

    // Booking stats
    const activeTrips = await Booking.countDocuments({ status: { $in: ['Approved', 'In Transit'] } });
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'Pending' });

    // Revenue
    const revenueData = await Invoice.aggregate([
      { $match: { status: { $in: ['Sent', 'Paid'] } } },
      { $group: { _id: null, totalRevenue: { $sum: '$grandTotal' } } }
    ]);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    // Monthly revenue for chart
    const monthlyRevenue = await Invoice.aggregate([
      { $match: { status: { $in: ['Sent', 'Paid'] } } },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          revenue: { $sum: '$grandTotal' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    // Fuel expense
    const fuelData = await FuelLog.aggregate([
      { $group: { _id: null, totalFuel: { $sum: '$totalCost' } } }
    ]);
    const totalFuelExpense = fuelData[0]?.totalFuel || 0;

    // Monthly fuel for chart
    const monthlyFuel = await FuelLog.aggregate([
      {
        $group: {
          _id: { month: { $month: '$fuelDate' }, year: { $year: '$fuelDate' } },
          expense: { $sum: '$totalCost' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    // Maintenance cost
    const maintenanceData = await Maintenance.aggregate([
      { $group: { _id: null, totalMaintenance: { $sum: '$cost' } } }
    ]);
    const totalMaintenanceCost = maintenanceData[0]?.totalMaintenance || 0;

    // Vehicle usage pie chart
    const vehicleUsage = await Vehicle.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Recent bookings
    const recentBookings = await Booking.find()
      .populate('vehicle', 'vehicleNumber')
      .populate('driver', 'name')
      .sort('-createdAt')
      .limit(5);

    // Alerts
    const thirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const expiryAlerts = await Vehicle.find({
      $or: [
        { insuranceExpiry: { $lte: thirtyDays } },
        { fitnessExpiry: { $lte: thirtyDays } }
      ]
    }).select('vehicleNumber insuranceExpiry fitnessExpiry');

    const licenseAlerts = await Driver.find({
      licenseExpiry: { $lte: thirtyDays }
    }).select('name licenseExpiry');

    res.json({
      success: true,
      data: {
        stats: {
          totalVehicles, availableVehicles, onTripVehicles, totalDrivers,
          activeTrips, totalBookings, pendingBookings,
          totalRevenue, totalFuelExpense, totalMaintenanceCost
        },
        charts: { monthlyRevenue, monthlyFuel, vehicleUsage },
        recentBookings,
        alerts: { expiryAlerts, licenseAlerts }
      }
    });
  } catch (error) {
    next(error);
  }
};
