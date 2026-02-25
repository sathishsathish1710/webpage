import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    unique: true,
    required: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  clientName: {
    type: String,
    required: true
  },
  clientPhone: String,
  clientGSTIN: String,
  items: [{
    description: String,
    quantity: { type: Number, default: 1 },
    hsnCode: String,
    rate: Number,
    amount: Number
  }],
  subtotal: {
    type: Number,
    required: true
  },
  cgstRate: {
    type: Number,
    default: 9
  },
  cgstAmount: {
    type: Number,
    default: 0
  },
  sgstRate: {
    type: Number,
    default: 9
  },
  sgstAmount: {
    type: Number,
    default: 0
  },
  grandTotal: {
    type: Number,
    required: true
  },
  amountInWords: String,
  pdfPath: String,
  status: {
    type: String,
    enum: ['Draft', 'Sent', 'Paid', 'Overdue'],
    default: 'Draft'
  },
  paymentDate: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Auto-generate invoice number
invoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    this.invoiceNumber = `SVT-${String(count + 1).padStart(4, '0')}`;
  }
  // Calculate GST
  if (this.subtotal) {
    this.cgstAmount = Math.round(this.subtotal * this.cgstRate / 100);
    this.sgstAmount = Math.round(this.subtotal * this.sgstRate / 100);
    this.grandTotal = this.subtotal + this.cgstAmount + this.sgstAmount;
  }
  next();
});

export default mongoose.model('Invoice', invoiceSchema);
