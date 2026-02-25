import Maintenance from '../models/Maintenance.js';
import Vehicle from '../models/Vehicle.js';

// @desc    Get all maintenance records
// @route   GET /api/maintenance
export const getMaintenanceRecords = async (req, res, next) => {
  try {
    const { vehicleId, status, page = 1, limit = 10 } = req.query;
    const query = {};
    if (vehicleId) query.vehicle = vehicleId;
    if (status) query.status = status;

    const total = await Maintenance.countDocuments(query);
    const records = await Maintenance.find(query)
      .populate('vehicle', 'vehicleNumber modelName')
      .sort('-serviceDate')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true, count: records.length, total,
      pages: Math.ceil(total / limit), data: records
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single maintenance record
// @route   GET /api/maintenance/:id
export const getMaintenanceRecord = async (req, res, next) => {
  try {
    const record = await Maintenance.findById(req.params.id)
      .populate('vehicle', 'vehicleNumber modelName');
    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    Create maintenance record
// @route   POST /api/maintenance
export const createMaintenance = async (req, res, next) => {
  try {
    req.body.createdBy = req.user?.id;
    const record = await Maintenance.create(req.body);

    // Update vehicle status
    if (req.body.status === 'In Progress') {
      await Vehicle.findByIdAndUpdate(req.body.vehicle, { status: 'Maintenance' });
    }

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    Update maintenance record
// @route   PUT /api/maintenance/:id
export const updateMaintenance = async (req, res, next) => {
  try {
    const record = await Maintenance.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    // If completed, set vehicle back to available
    if (req.body.status === 'Completed') {
      await Vehicle.findByIdAndUpdate(record.vehicle, { status: 'Available' });
    }

    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete maintenance record
// @route   DELETE /api/maintenance/:id
export const deleteMaintenance = async (req, res, next) => {
  try {
    const record = await Maintenance.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }
    res.json({ success: true, message: 'Record deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming service alerts
// @route   GET /api/maintenance/alerts/upcoming
export const getUpcomingAlerts = async (req, res, next) => {
  try {
    const sevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const alerts = await Maintenance.find({
      nextServiceDate: { $lte: sevenDays },
      status: { $ne: 'Completed' }
    }).populate('vehicle', 'vehicleNumber');

    res.json({ success: true, data: alerts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get maintenance cost summary
// @route   GET /api/maintenance/stats/costs
export const getMaintenanceCosts = async (req, res, next) => {
  try {
    const monthlyCosts = await Maintenance.aggregate([
      {
        $group: {
          _id: { year: { $year: '$serviceDate' }, month: { $month: '$serviceDate' } },
          totalCost: { $sum: '$cost' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const totalCost = await Maintenance.aggregate([
      { $group: { _id: null, total: { $sum: '$cost' } } }
    ]);

    const byType = await Maintenance.aggregate([
      { $group: { _id: '$type', totalCost: { $sum: '$cost' }, count: { $sum: 1 } } },
      { $sort: { totalCost: -1 } }
    ]);

    res.json({
      success: true,
      data: { monthlyCosts, totalCost: totalCost[0]?.total || 0, byType }
    });
  } catch (error) {
    next(error);
  }
};
