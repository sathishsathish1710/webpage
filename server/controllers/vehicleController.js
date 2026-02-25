import Vehicle from '../models/Vehicle.js';

// @desc    Get all vehicles
// @route   GET /api/vehicles
export const getVehicles = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) query.vehicleNumber = { $regex: search, $options: 'i' };

    const total = await Vehicle.countDocuments(query);
    const vehicles = await Vehicle.find(query)
      .populate('driverAssigned', 'name phone')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: vehicles.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: vehicles
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
export const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('driverAssigned', 'name phone licenseNumber');
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Create vehicle
// @route   POST /api/vehicles
export const createVehicle = async (req, res, next) => {
  try {
    if (req.file) req.body.rcDocument = req.file.path;
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
export const updateVehicle = async (req, res, next) => {
  try {
    if (req.file) req.body.rcDocument = req.file.path;
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
export const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get vehicle stats
// @route   GET /api/vehicles/stats/overview
export const getVehicleStats = async (req, res, next) => {
  try {
    const total = await Vehicle.countDocuments();
    const available = await Vehicle.countDocuments({ status: 'Available' });
    const onTrip = await Vehicle.countDocuments({ status: 'On Trip' });
    const maintenance = await Vehicle.countDocuments({ status: 'Maintenance' });

    const expiringInsurance = await Vehicle.find({
      insuranceExpiry: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
    }).select('vehicleNumber insuranceExpiry');

    const expiringFitness = await Vehicle.find({
      fitnessExpiry: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
    }).select('vehicleNumber fitnessExpiry');

    res.json({
      success: true,
      data: { total, available, onTrip, maintenance, expiringInsurance, expiringFitness }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get expiry alerts
// @route   GET /api/vehicles/alerts/expiry
export const getExpiryAlerts = async (req, res, next) => {
  try {
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const alerts = await Vehicle.find({
      $or: [
        { insuranceExpiry: { $lte: thirtyDaysFromNow } },
        { fitnessExpiry: { $lte: thirtyDaysFromNow } }
      ]
    }).select('vehicleNumber insuranceExpiry fitnessExpiry');

    res.json({ success: true, data: alerts });
  } catch (error) {
    next(error);
  }
};
