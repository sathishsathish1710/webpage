import mongoose from 'mongoose';

const fuelLogSchema = new mongoose.Schema({
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver'
  },
  fuelDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  fuelType: {
    type: String,
    enum: ['Diesel', 'Petrol'],
    default: 'Diesel'
  },
  litres: {
    type: Number,
    required: true
  },
  pricePerLitre: {
    type: Number,
    required: true
  },
  totalCost: {
    type: Number,
    required: true
  },
  odometerReading: {
    type: Number,
    required: true
  },
  distanceCovered: {
    type: Number,
    default: 0 // calculated from prev reading
  },
  fuelStation: String,
  receipt: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Auto-calculate total cost
fuelLogSchema.pre('save', function(next) {
  if (this.litres && this.pricePerLitre) {
    this.totalCost = Math.round(this.litres * this.pricePerLitre * 100) / 100;
  }
  next();
});

export default mongoose.model('FuelLog', fuelLogSchema);
