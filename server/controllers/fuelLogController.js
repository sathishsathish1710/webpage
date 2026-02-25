import FuelLog from '../models/FuelLog.js';
import { predictFuelCost } from '../utils/helpers.js';

// @desc    Get all fuel logs
// @route   GET /api/fuel-logs
export const getFuelLogs = async (req, res, next) => {
  try {
    const { vehicleId, page = 1, limit = 10 } = req.query;
    const query = {};
    if (vehicleId) query.vehicle = vehicleId;

    const total = await FuelLog.countDocuments(query);
    const logs = await FuelLog.find(query)
      .populate('vehicle', 'vehicleNumber modelName')
      .populate('driver', 'name')
      .sort('-fuelDate')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true, count: logs.length, total,
      pages: Math.ceil(total / limit), data: logs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create fuel log
// @route   POST /api/fuel-logs
export const createFuelLog = async (req, res, next) => {
  try {
    req.body.createdBy = req.user?.id;

    // Calculate distance from previous reading
    const prevLog = await FuelLog.findOne({ vehicle: req.body.vehicle })
      .sort('-fuelDate');
    if (prevLog && req.body.odometerReading) {
      req.body.distanceCovered = req.body.odometerReading - prevLog.odometerReading;
    }

    const log = await FuelLog.create(req.body);
    res.status(201).json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
};

// @desc    Update fuel log
// @route   PUT /api/fuel-logs/:id
export const updateFuelLog = async (req, res, next) => {
  try {
    const log = await FuelLog.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!log) {
      return res.status(404).json({ success: false, message: 'Fuel log not found' });
    }
    res.json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete fuel log
// @route   DELETE /api/fuel-logs/:id
export const deleteFuelLog = async (req, res, next) => {
  try {
    const log = await FuelLog.findByIdAndDelete(req.params.id);
    if (!log) {
      return res.status(404).json({ success: false, message: 'Fuel log not found' });
    }
    res.json({ success: true, message: 'Fuel log deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get fuel statistics
// @route   GET /api/fuel-logs/stats/overview
export const getFuelStats = async (req, res, next) => {
  try {
    const monthlyFuel = await FuelLog.aggregate([
      {
        $group: {
          _id: { year: { $year: '$fuelDate' }, month: { $month: '$fuelDate' } },
          totalCost: { $sum: '$totalCost' },
          totalLitres: { $sum: '$litres' },
          totalDistance: { $sum: '$distanceCovered' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const totalExpense = await FuelLog.aggregate([
      { $group: { _id: null, total: { $sum: '$totalCost' }, litres: { $sum: '$litres' } } }
    ]);

    const byVehicle = await FuelLog.aggregate([
      {
        $group: {
          _id: '$vehicle',
          totalCost: { $sum: '$totalCost' },
          totalLitres: { $sum: '$litres' }
        }
      },
      {
        $lookup: {
          from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicleInfo'
        }
      },
      { $unwind: '$vehicleInfo' },
      {
        $project: {
          vehicleNumber: '$vehicleInfo.vehicleNumber',
          totalCost: 1, totalLitres: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        monthlyFuel,
        totalExpense: totalExpense[0]?.total || 0,
        totalLitres: totalExpense[0]?.litres || 0,
        byVehicle
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get fuel prediction
// @route   GET /api/fuel-logs/predict/:vehicleId
export const getFuelPrediction = async (req, res, next) => {
  try {
    const logs = await FuelLog.find({ vehicle: req.params.vehicleId })
      .sort('fuelDate')
      .limit(12);

    if (logs.length < 3) {
      return res.json({
        success: true,
        data: { predicted: null, message: 'Need at least 3 fuel records for prediction' }
      });
    }

    const predicted = predictFuelCost(logs);

    // Monthly aggregation for chart
    const monthlyData = await FuelLog.aggregate([
      { $match: { vehicle: logs[0].vehicle } },
      {
        $group: {
          _id: { month: { $month: '$fuelDate' }, year: { $year: '$fuelDate' } },
          totalCost: { $sum: '$totalCost' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      data: { predicted, monthlyData, message: `Predicted next month fuel cost: ₹${predicted}` }
    });
  } catch (error) {
    next(error);
  }
};
