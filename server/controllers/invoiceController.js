import Invoice from '../models/Invoice.js';
import Booking from '../models/Booking.js';
import { generateInvoicePDF } from '../utils/pdfGenerator.js';
import { numberToWords } from '../utils/helpers.js';

// @desc    Get all invoices
// @route   GET /api/invoices
export const getInvoices = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Invoice.countDocuments(query);
    const invoices = await Invoice.find(query)
      .populate('booking', 'pickupLocation dropLocation loadType')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true, count: invoices.length, total,
      pages: Math.ceil(total / limit), data: invoices
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('booking');
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Create invoice from booking
// @route   POST /api/invoices
export const createInvoice = async (req, res, next) => {
  try {
    const { bookingId, items, clientGSTIN } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const subtotal = items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const amountInWords = numberToWords(Math.round(subtotal * 1.18));

    const invoice = await Invoice.create({
      booking: bookingId,
      clientName: booking.clientName,
      clientPhone: booking.clientPhone,
      clientGSTIN,
      items,
      subtotal,
      amountInWords,
      createdBy: req.user?.id
    });

    // Generate PDF
    const pdfPath = await generateInvoicePDF(invoice);
    invoice.pdfPath = pdfPath;
    await invoice.save();

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Update invoice
// @route   PUT /api/invoices/:id
export const updateInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

// @desc    Download invoice PDF
// @route   GET /api/invoices/:id/download
export const downloadInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('booking');
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    // Regenerate PDF
    const pdfPath = await generateInvoicePDF(invoice);
    res.download(pdfPath, `invoice-${invoice.invoiceNumber}.pdf`);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
export const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    res.json({ success: true, message: 'Invoice deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue summary
// @route   GET /api/invoices/stats/revenue
export const getRevenueSummary = async (req, res, next) => {
  try {
    const monthlyRevenue = await Invoice.aggregate([
      { $match: { status: { $in: ['Sent', 'Paid'] } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          totalRevenue: { $sum: '$grandTotal' },
          totalGST: { $sum: { $add: ['$cgstAmount', '$sgstAmount'] } },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const totalRevenue = await Invoice.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } }
    ]);

    res.json({
      success: true,
      data: {
        monthlyRevenue,
        totalRevenue: totalRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    next(error);
  }
};
