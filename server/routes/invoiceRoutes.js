import express from 'express';
import {
  getInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice,
  downloadInvoice, getRevenueSummary
} from '../controllers/invoiceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats/revenue', protect, getRevenueSummary);

router.route('/')
  .get(protect, getInvoices)
  .post(protect, authorize('admin', 'manager'), createInvoice);

router.route('/:id')
  .get(protect, getInvoice)
  .put(protect, authorize('admin', 'manager'), updateInvoice)
  .delete(protect, authorize('admin'), deleteInvoice);

router.get('/:id/download', protect, downloadInvoice);

export default router;
