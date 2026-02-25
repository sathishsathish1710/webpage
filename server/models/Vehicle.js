import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: [true, 'Vehicle number is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  modelName: {
    type: String,
    default: 'BharatBenz 10-Wheel Tipper'
  },
  loadCapacity: {
    type: Number,
    required: true,
    default: 16 // in tonnes
  },
  driverAssigned: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
  },
  rcDocument: {
    type: String, // file path
    default: null
  },
  insuranceExpiry: {
    type: Date,
    required: true
  },
  fitnessExpiry: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'On Trip', 'Maintenance'],
    default: 'Available'
  },
  fuelAverage: {
    type: Number,
    default: 4 // km per litre
  },
  gpsCoordinates: {
    lat: { type: Number, default: 12.9716 },
    lng: { type: Number, default: 79.1318 }
  },
  totalTrips: {
    type: Number,
    default: 0
  },
  totalKm: {
    type: Number,
    default: 0
  },
  image: String
}, { timestamps: true });

vehicleSchema.virtual('isInsuranceExpiring').get(function() {
  const daysLeft = Math.ceil((this.insuranceExpiry - new Date()) / (1000 * 60 * 60 * 24));
  return daysLeft <= 30;
});

vehicleSchema.virtual('isFitnessExpiring').get(function() {
  const daysLeft = Math.ceil((this.fitnessExpiry - new Date()) / (1000 * 60 * 60 * 24));
  return daysLeft <= 30;
});

vehicleSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Vehicle', vehicleSchema);
