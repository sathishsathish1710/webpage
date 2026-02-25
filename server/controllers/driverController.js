import Driver from '../models/Driver.js';

// @desc    Get all drivers
// @route   GET /api/drivers
export const getDrivers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };

    const total = await Driver.countDocuments(query);
    const drivers = await Driver.find(query)
      .populate('assignedVehicle', 'vehicleNumber modelName')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: drivers.length,
      total,
      pages: Math.ceil(total / limit),
      data: drivers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single driver
// @route   GET /api/drivers/:id
export const getDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .populate('assignedVehicle', 'vehicleNumber modelName status');
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    res.json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Create driver
// @route   POST /api/drivers
export const createDriver = async (req, res, next) => {
  try {
    if (req.file) req.body.photo = req.file.path;
    const driver = await Driver.create(req.body);
    res.status(201).json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
export const updateDriver = async (req, res, next) => {
  try {
    if (req.file) req.body.photo = req.file.path;
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    res.json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
export const deleteDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    res.json({ success: true, message: 'Driver deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark attendance
// @route   POST /api/drivers/:id/attendance
export const markAttendance = async (req, res, next) => {
  try {
    const { status } = req.body;
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    const today = new Date().toDateString();
    const existing = driver.attendance.find(a => new Date(a.date).toDateString() === today);
    if (existing) {
      existing.status = status;
    } else {
      driver.attendance.push({ date: new Date(), status });
    }

    await driver.save();
    res.json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Get license expiry alerts
// @route   GET /api/drivers/alerts/license
export const getLicenseAlerts = async (req, res, next) => {
  try {
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const drivers = await Driver.find({
      licenseExpiry: { $lte: thirtyDaysFromNow }
    }).select('name phone licenseNumber licenseExpiry');

    res.json({ success: true, data: drivers });
  } catch (error) {
    next(error);
  }
};
