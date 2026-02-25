import mongoose from 'mongoose';

const maintenanceSchema = new mongoose.Schema({
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  type: {
    type: String,
    enum: ['Oil Change', 'Tyre Replacement', 'Engine Repair', 'Brake Service', 'General Service', 'Body Work', 'Electrical', 'Other'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  cost: {
    type: Number,
    required: true,
    default: 0
  },
  serviceDate: {
    type: Date,
    required: true
  },
  nextServiceDate: {
    type: Date
  },
  odometerReading: {
    type: Number
  },
  mechanic: String,
  garage: String,
  status: {
    type: String,
    enum: ['Scheduled', 'In Progress', 'Completed'],
    default: 'Scheduled'
  },
  receipts: [String], // file paths
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

export default mongoose.model('Maintenance', maintenanceSchema);
