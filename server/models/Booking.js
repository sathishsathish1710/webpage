import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  clientName: {
    type: String,
    required: [true, 'Client name is required'],
    trim: true
  },
  clientPhone: {
    type: String,
    required: [true, 'Client phone is required']
  },
  clientEmail: String,
  pickupLocation: {
    type: String,
    required: [true, 'Pickup location is required']
  },
  dropLocation: {
    type: String,
    required: [true, 'Drop location is required']
  },
  loadType: {
    type: String,
    enum: ['M-Sand', 'P-Sand', 'Dust', 'Blue Metals', 'Gravel', 'Cement', 'Other'],
    required: true
  },
  loadWeight: {
    type: Number, // in tonnes
    default: 0
  },
  distance: {
    type: Number, // in km
    default: 0
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    default: null
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
  },
  estimatedPrice: {
    type: Number,
    default: 0
  },
  finalPrice: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'In Transit', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  tripStartTime: Date,
  tripEndTime: Date,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Auto-calculate estimated price based on distance and load
bookingSchema.pre('save', function(next) {
  if (this.distance && this.loadWeight && !this.estimatedPrice) {
    const ratePerKmPerTon = 15;
    this.estimatedPrice = Math.round(this.distance * this.loadWeight * ratePerKmPerTon);
  }
  next();
});

export default mongoose.model('Booking', bookingSchema);
