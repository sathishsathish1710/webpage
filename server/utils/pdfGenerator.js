import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { numberToWords } from './helpers.js';

export const generateInvoicePDF = async (invoice) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const fileName = `invoice-${invoice.invoiceNumber}.pdf`;
    const filePath = path.join('uploads', fileName);
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // Header
    doc.fontSize(10).text('GSTIN: 33CEGPV8760N1ZN', 50, 50);
    doc.fontSize(8).text('Cell: 9787976665 / 8925675575', 400, 50);

    doc.fontSize(16).font('Helvetica-Bold')
      .text('SRI VALLIMURUGAN TRANSPORT & SUPPLIERS', 50, 80, { align: 'center' });
    doc.fontSize(8).font('Helvetica')
      .text('No. 96, First Floor, Perumal Kuppam Road, Erukkambattu Village', { align: 'center' })
      .text('Katpadi Taluk, Vellore Dt. - 632520', { align: 'center' });

    doc.fontSize(12).font('Helvetica-Bold').text('TAX INVOICE', { align: 'center' });
    doc.moveDown();

    // Invoice Details
    const detailY = 160;
    doc.fontSize(9).font('Helvetica');
    doc.text(`Name & Address: ${invoice.clientName}`, 50, detailY);
    doc.text(`Invoice No: ${invoice.invoiceNumber}`, 350, detailY);
    doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString('en-IN')}`, 350, detailY + 15);
    if (invoice.clientGSTIN) {
      doc.text(`GSTIN: ${invoice.clientGSTIN}`, 50, detailY + 30);
    }

    // Table Header
    const tableTop = detailY + 60;
    doc.font('Helvetica-Bold').fontSize(9);
    const cols = [50, 80, 280, 340, 400, 460, 520];
    doc.text('S.No', cols[0], tableTop);
    doc.text('Description', cols[1], tableTop);
    doc.text('Qty', cols[2], tableTop);
    doc.text('HSN', cols[3], tableTop);
    doc.text('Rate', cols[4], tableTop);
    doc.text('Amount', cols[5], tableTop);

    doc.moveTo(50, tableTop + 15).lineTo(560, tableTop + 15).stroke();

    // Items
    doc.font('Helvetica').fontSize(9);
    let y = tableTop + 25;
    invoice.items.forEach((item, i) => {
      doc.text(i + 1, cols[0], y);
      doc.text(item.description || '', cols[1], y);
      doc.text(item.quantity?.toString() || '1', cols[2], y);
      doc.text(item.hsnCode || '', cols[3], y);
      doc.text(`₹${item.rate?.toFixed(2) || '0.00'}`, cols[4], y);
      doc.text(`₹${item.amount?.toFixed(2) || '0.00'}`, cols[5], y);
      y += 20;
    });

    // Totals
    const totalY = Math.max(y + 20, 500);
    doc.moveTo(350, totalY).lineTo(560, totalY).stroke();
    doc.font('Helvetica-Bold');
    doc.text('TOTAL', 350, totalY + 5);
    doc.text(`₹${invoice.subtotal?.toFixed(2)}`, 470, totalY + 5);

    doc.text(`CGST @ ${invoice.cgstRate}%`, 350, totalY + 22);
    doc.text(`₹${invoice.cgstAmount?.toFixed(2)}`, 470, totalY + 22);

    doc.text(`SGST @ ${invoice.sgstRate}%`, 350, totalY + 39);
    doc.text(`₹${invoice.sgstAmount?.toFixed(2)}`, 470, totalY + 39);

    doc.moveTo(350, totalY + 55).lineTo(560, totalY + 55).stroke();
    doc.fontSize(11).text('GRAND TOTAL', 350, totalY + 60);
    doc.text(`₹${invoice.grandTotal?.toFixed(2)}`, 460, totalY + 60);

    // Amount in words
    doc.fontSize(8).font('Helvetica');
    doc.text(`Amount: ${numberToWords(invoice.grandTotal)}`, 50, totalY + 20);

    // Bank Details
    const bankY = totalY + 90;
    doc.font('Helvetica-Bold').fontSize(9).text('Bank Details:', 50, bankY);
    doc.font('Helvetica').fontSize(8);
    doc.text('Bank Name: THE FEDERAL BANK LTD', 50, bankY + 15);
    doc.text('Account No: 23930200000538', 50, bankY + 28);
    doc.text('IFSC: FDRL0002393', 50, bankY + 41);
    doc.text('Branch: MATHANDAKUPPAM', 50, bankY + 54);

    // Signature
    doc.font('Helvetica-Bold').fontSize(9);
    doc.text('For: Sri Vallimurugan Transport & Suppliers', 350, bankY + 5);
    doc.text('Authorised Signatory', 380, bankY + 55);
    doc.text('Customer Sign.', 230, bankY + 55);

    doc.end();

    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
};
