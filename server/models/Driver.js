import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Driver name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    maxlength: 15
  },
  licenseNumber: {
    type: String,
    required: [true, 'License number is required'],
    unique: true,
    uppercase: true
  },
  licenseExpiry: {
    type: Date,
    required: true
  },
  salary: {
    type: Number,
    required: true,
    default: 15000
  },
  assignedVehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    default: null
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  attendance: [{
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['Present', 'Absent', 'Leave'], default: 'Present' }
  }],
  address: String,
  emergencyContact: String,
  photo: String,
  isActive: {
    type: Boolean,
    default: true
  },
  joiningDate: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

driverSchema.virtual('isLicenseExpiring').get(function() {
  const daysLeft = Math.ceil((this.licenseExpiry - new Date()) / (1000 * 60 * 60 * 24));
  return daysLeft <= 30;
});

driverSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Driver', driverSchema);
