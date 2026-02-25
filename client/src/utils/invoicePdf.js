import { jsPDF } from 'jspdf';

/**
 * Number to words (Indian format)
 */
const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function numToWords(n) {
  if (n === 0) return 'Zero';
  if (n < 0) return 'Minus ' + numToWords(-n);

  let str = '';
  if (Math.floor(n / 10000000) > 0) { str += numToWords(Math.floor(n / 10000000)) + ' Crore '; n %= 10000000; }
  if (Math.floor(n / 100000) > 0) { str += numToWords(Math.floor(n / 100000)) + ' Lakh '; n %= 100000; }
  if (Math.floor(n / 1000) > 0) { str += numToWords(Math.floor(n / 1000)) + ' Thousand '; n %= 1000; }
  if (Math.floor(n / 100) > 0) { str += ones[Math.floor(n / 100)] + ' Hundred '; n %= 100; }
  if (n > 0) {
    if (str) str += 'and ';
    if (n < 20) str += ones[n];
    else { str += tens[Math.floor(n / 10)]; if (n % 10) str += ' ' + ones[n % 10]; }
  }
  return str.trim();
}

export function numberToWords(amount) {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  let result = 'Rupees ' + numToWords(rupees);
  if (paise > 0) result += ' and ' + numToWords(paise) + ' Paise';
  result += ' Only';
  return result;
}

/**
 * Generate the exact invoice PDF matching the physical bill format
 * of Sri Vallimurugan Transport & Suppliers
 */
export function generateInvoicePDF(data) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pw = 210; // page width A4
  const ph = 297; // page height A4

  // Layout constants
  const L = 14;        // left edge of outer box
  const R = pw - 14;   // right edge of outer box
  const W = R - L;     // usable width
  const T = 12;        // top edge of outer box

  // Colors
  const green = [0, 120, 0];
  const darkGreen = [0, 90, 0];
  const red = [200, 0, 0];
  const black = [0, 0, 0];

  // Helper: draw green rect
  const gLine = (x1, y1, x2, y2, w = 0.4) => {
    doc.setDrawColor(...green);
    doc.setLineWidth(w);
    doc.line(x1, y1, x2, y2);
  };
  const gRect = (x, y, w, h, lw = 0.4) => {
    doc.setDrawColor(...green);
    doc.setLineWidth(lw);
    doc.rect(x, y, w, h);
  };

  // ═══════════════════════════════════════════════
  // OUTER DOUBLE BORDER
  // ═══════════════════════════════════════════════
  gRect(L - 2, T - 2, W + 4, 274, 1.0);
  gRect(L, T, W, 270, 0.4);

  // ═══════════════════════════════════════════════
  // ROW 1: GSTIN + Cell numbers (y = T to T+6)
  // ═══════════════════════════════════════════════
  let y = T + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...black);
  doc.text('GSTIN: 33CEGPV8760N1ZN', L + 2, y);

  doc.setFont('helvetica', 'normal');
  doc.text('Cell : 9787976665', R - 2, y, { align: 'right' });
  doc.text('8925675575', R - 2, y + 4, { align: 'right' });

  // ═══════════════════════════════════════════════
  // ROW 2: RVB Logo + TAX INVOICE (y ~ T+8 to T+20)
  // ═══════════════════════════════════════════════
  // RVB circle logo
  const logoX = L + 16;
  const logoY = T + 16;
  doc.setDrawColor(...red);
  doc.setLineWidth(0.8);
  doc.circle(logoX, logoY, 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...red);
  doc.text('RVB', logoX, logoY + 2, { align: 'center' });

  // TAX INVOICE
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...black);
  doc.text('TAX INVOICE', pw / 2, T + 12, { align: 'center' });

  // ═══════════════════════════════════════════════
  // ROW 3: Company Name + Address + Services
  // ═══════════════════════════════════════════════
  y = T + 22;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkGreen);
  doc.text('SRI VALLIMURUGAN TRANSPORT & SUPPLIERS', pw / 2, y, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...black);
  doc.text('No. 96, First Floor, Perumal kuppam Road,  Erukkambattu Village.', pw / 2, y + 5, { align: 'center' });
  doc.text('Katpadi Taluk. Vellore Dt. - 632520', pw / 2, y + 9, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...red);
  doc.text('M-Sand, P-Sand, Dust & Blue Metals, Hirer of Tipper & JCB, Hittachi', pw / 2, y + 14, { align: 'center' });

  // ═══════════════════════════════════════════════
  // DETAILS SECTION: Name/Address + Invoice details
  // Using bordered cells like the real invoice
  // ═══════════════════════════════════════════════
  const detY = T + 40;         // top of details section
  const detH = 28;             // total height of details box
  const midX = L + W * 0.55;  // vertical divider between left & right
  const valX = midX + 26;     // where values start on right side
  const rowH = 7;              // row height for right-side fields

  // Outer box for entire details section
  gRect(L, detY, W, detH);

  // Vertical divider
  gLine(midX, detY, midX, detY + detH);

  // Right side horizontal lines (4 rows: Invoice No, Date, Time, Vehicle No)
  gLine(midX, detY + rowH, R, detY + rowH);
  gLine(midX, detY + rowH * 2, R, detY + rowH * 2);
  gLine(midX, detY + rowH * 3, R, detY + rowH * 3);

  // Vertical line between label and value on right side
  gLine(valX, detY, valX, detY + detH);

  // Horizontal line separating GSTIN row at bottom of left side
  gLine(L, detY + detH - rowH, midX, detY + detH - rowH);

  // ── LEFT SIDE: Name & Address ──
  doc.setTextColor(...black);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Name & Address', L + 2, detY + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  if (data.clientName) {
    const nameStr = data.clientName + (data.clientAddress ? ',  ' + data.clientAddress : '');
    const nameLines = doc.splitTextToSize(nameStr, midX - L - 6);
    doc.text(nameLines, L + 2, detY + 10);
  }

  // GSTIN (bottom-left cell)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('GSTIN', L + 2, detY + detH - rowH + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(data.clientGSTIN || '', L + 18, detY + detH - rowH + 4.5);

  // ── RIGHT SIDE: Invoice No, Date, Time, Vehicle No ──
  const rLabels = ['Invoice No.', 'Date', 'Time', 'Vehicle No.'];
  const rValues = [
    String(data.invoiceNumber || ''),
    data.date || '',
    data.time || '',
    data.vehicleNumber || ''
  ];

  doc.setFontSize(8);
  for (let i = 0; i < 4; i++) {
    const ry = detY + (rowH * i) + 4.5;
    doc.setFont('helvetica', 'bold');
    doc.text(rLabels[i], midX + 2, ry);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(rValues[i], valX + 2, ry);
    doc.setFontSize(8);
  }

  // ═══════════════════════════════════════════════
  // ITEMS TABLE
  // ═══════════════════════════════════════════════
  const tableTop = detY + detH;
  const tableBottom = T + 232; // fixed bottom position

  // Column X positions (left edge of each column)
  const col = {
    sno:    L,
    desc:   L + 14,
    qty:    L + W * 0.48,
    hsn:    L + W * 0.56,
    rate:   L + W * 0.68,
    amount: L + W * 0.82,
  };

  // Table outer box
  gRect(L, tableTop, W, tableBottom - tableTop);

  // Table header row
  const hdrH = 7;
  gLine(L, tableTop + hdrH, R, tableTop + hdrH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...black);
  // Header labels - centered in each column
  const hdrMid = (x1, x2) => (x1 + x2) / 2;
  doc.text('S.No.', hdrMid(col.sno, col.desc), tableTop + 4.5, { align: 'center' });
  doc.text('DESCRIPTION OF GOODS', hdrMid(col.desc, col.qty), tableTop + 4.5, { align: 'center' });
  doc.text('Qty', hdrMid(col.qty, col.hsn), tableTop + 4.5, { align: 'center' });
  doc.text('HSN Code', hdrMid(col.hsn, col.rate), tableTop + 4.5, { align: 'center' });
  doc.text('RATE', hdrMid(col.rate, col.amount), tableTop + 4.5, { align: 'center' });
  doc.text('AMOUNT', hdrMid(col.amount, R), tableTop + 4.5, { align: 'center' });

  // ── Compute totTop early so we can limit column lines ──
  const totRow = 7;
  const totTop = tableBottom - (totRow * 4); // 4 rows: Total, CGST, SGST, Grand Total

  // Column vertical lines
  // desc, qty, hsn stop at totTop (amount-in-words area below)
  gLine(col.desc, tableTop, col.desc, totTop);
  gLine(col.qty, tableTop, col.qty, totTop);
  gLine(col.hsn, tableTop, col.hsn, totTop);
  // rate and amount extend full height
  gLine(col.rate, tableTop, col.rate, tableBottom);
  gLine(col.amount, tableTop, col.amount, tableBottom);

  // ── Item rows ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  let itemY = tableTop + hdrH + 5;

  (data.items || []).forEach((item, i) => {
    // S.No - center in column
    const snoMid = (col.sno + col.desc) / 2;
    doc.text(String(i + 1), snoMid, itemY, { align: 'center' });

    // Description - left aligned
    const maxDescW = col.qty - col.desc - 4;
    const descLines = doc.splitTextToSize(item.description || '', maxDescW);
    doc.text(descLines, col.desc + 2, itemY);

    // Qty - center in column
    if (item.qty) {
      const qtyMid = (col.qty + col.hsn) / 2;
      doc.text(String(item.qty), qtyMid, itemY, { align: 'center' });
    }

    // HSN - center in column
    if (item.hsnCode) {
      const hsnMid = (col.hsn + col.rate) / 2;
      doc.text(item.hsnCode, hsnMid, itemY, { align: 'center' });
    }

    // Rate - right aligned within rate column
    if (item.rate) {
      doc.text(item.rate.toFixed(2), col.amount - 3, itemY, { align: 'right' });
    }

    // Amount - right aligned within amount column
    if (item.amount) {
      doc.text(item.amount.toFixed(2), R - 3, itemY, { align: 'right' });
    }

    itemY += Math.max(descLines.length * 5, 6);
  });

  // ═══════════════════════════════════════════════
  // TOTALS SECTION (bottom-right of items table)
  // ═══════════════════════════════════════════════
  // totRow and totTop already computed above (before column lines)
  const totLabelX = col.rate;    // left edge of totals label area
  const totValX = col.amount;    // left edge of totals value area

  // Horizontal lines for totals rows
  gLine(totLabelX, totTop, R, totTop);
  gLine(totLabelX, totTop + totRow, R, totTop + totRow);
  gLine(totLabelX, totTop + totRow * 2, R, totTop + totRow * 2);
  gLine(totLabelX, totTop + totRow * 3, R, totTop + totRow * 3);

  // Vertical line between label and value in totals
  gLine(totValX, totTop, totValX, tableBottom);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);

  // TOTAL
  const totLabelMid = (totLabelX + totValX) / 2;
  doc.text('TOTAL', totLabelMid, totTop + 4.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text(data.total.toFixed(2), R - 3, totTop + 4.5, { align: 'right' });

  // CGST
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(`CGST @ ${data.cgstRate || 9}%`, totLabelMid, totTop + totRow + 4.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(data.cgstAmount.toFixed(2), R - 3, totTop + totRow + 4.5, { align: 'right' });

  // SGST  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(`SGST @ ${data.sgstRate || 9}%`, totLabelMid, totTop + totRow * 2 + 4.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(data.sgstAmount.toFixed(2), R - 3, totTop + totRow * 2 + 4.5, { align: 'right' });

  // GRAND TOTAL
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('GRAND', totLabelMid, totTop + totRow * 3 + 3, { align: 'center' });
  doc.text('TOTAL', totLabelMid, totTop + totRow * 3 + 6.5, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(data.grandTotal.toFixed(2), R - 3, totTop + totRow * 3 + 5, { align: 'right' });

  // ── AMOUNT IN WORDS (bottom-left of table, boxed) ──
  // Horizontal line across full width at totTop to separate amount area
  gLine(L, totTop, totLabelX, totTop);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('AMOUNT:', L + 2, totTop + 4.5);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  const wordsStr = numberToWords(data.grandTotal);
  const maxWordsW = totLabelX - L - 6;
  const wordLines = doc.splitTextToSize(wordsStr, maxWordsW);
  doc.text(wordLines, L + 3, totTop + 10);

  // ═══════════════════════════════════════════════
  // BANK DETAILS & SIGNATURES
  // ═══════════════════════════════════════════════
  const bankY = tableBottom + 2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...black);
  doc.text('Bank Details:', L + 2, bankY + 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  const bx = L + 5;  // bank label x
  const bvx = L + 28; // bank value x
  doc.text('Bank Name', bx, bankY + 9);
  doc.text(': THE FEDERAL BANK LTD', bvx, bankY + 9);
  doc.text('Account No', bx, bankY + 13);
  doc.text(': 23930200000538', bvx, bankY + 13);
  doc.text('IFSC', bx, bankY + 17);
  doc.text(': FDRL0002393', bvx, bankY + 17);
  doc.text('Branch', bx, bankY + 21);
  doc.text(': MATHANDAKUPPAM', bvx, bankY + 21);

  // "For. Sri Vallimurugan..." on right
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.text('For. Sri Vallimurugan Transport & Suppliers', R - 3, bankY + 4, { align: 'right' });

  // Signature line
  gLine(L, bankY + 24, R, bankY + 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Customer Sign.', L + W * 0.25, bankY + 29, { align: 'center' });
  doc.text('Authorised Signatory.', R - W * 0.18, bankY + 29, { align: 'center' });

  // Save
  const fileName = `SVT-Invoice-${data.invoiceNumber || 'draft'}.pdf`;
  doc.save(fileName);
  return fileName;
}
