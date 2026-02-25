import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLock, FiFileText, FiPlus, FiTrash2, FiDownload, FiEye, FiX, FiCheck } from 'react-icons/fi';
import { generateInvoicePDF, numberToWords } from '../utils/invoicePdf';

const INVOICE_PASSWORD = 'Sathish@123';

const emptyItem = { description: '', qty: '', hsnCode: '', rate: '', amount: '' };

const InvoicesPage = () => {
  // ─── Password Gate ───
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [pwError, setPwError] = useState('');

  // ─── Invoice Form ───
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState(() => {
    const d = new Date();
    return d.toTimeString().slice(0, 5);
  });
  const [clientName, setClientName] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientGSTIN, setClientGSTIN] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [cgstRate, setCgstRate] = useState(9);
  const [sgstRate, setSgstRate] = useState(9);

  // ─── History ───
  const [savedInvoices, setSavedInvoices] = useState([]);
  const [showPreview, setShowPreview] = useState(false);

  // Load saved invoices from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('svt_invoices');
    if (saved) setSavedInvoices(JSON.parse(saved));
  }, []);

  const saveInvoiceToHistory = useCallback((inv) => {
    setSavedInvoices(prev => {
      const updated = [inv, ...prev];
      localStorage.setItem('svt_invoices', JSON.stringify(updated.slice(0, 100)));
      return updated;
    });
  }, []);

  // ─── Password Submit ───
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === INVOICE_PASSWORD) {
      setIsAuthenticated(true);
      setPwError('');
    } else {
      setPwError('Invalid password! Please try again.');
      setPassword('');
    }
  };

  // ─── Item handlers ───
  const updateItem = (index, field, value) => {
    setItems(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ));
  };

  const addItem = () => setItems(prev => [...prev, { ...emptyItem }]);

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  // ─── Calculations ───
  const getAmount = (item) => parseFloat(item.amount) || 0;

  const total = items.reduce((sum, item) => sum + getAmount(item), 0);
  const cgstAmount = (total * cgstRate) / 100;
  const sgstAmount = (total * sgstRate) / 100;
  const grandTotal = total + cgstAmount + sgstAmount;

  // ─── Generate PDF ───
  const handleDownload = () => {
    const invoiceData = {
      invoiceNumber,
      date: formatDate(date),
      time: formatTime(time),
      clientName,
      clientAddress,
      clientGSTIN,
      vehicleNumber,
      items: items.map(item => ({
        ...item,
        qty: parseFloat(item.qty) || 0,
        rate: parseFloat(item.rate) || 0,
        amount: getAmount(item),
      })),
      total,
      cgstRate,
      sgstRate,
      cgstAmount,
      sgstAmount,
      grandTotal,
    };

    const fileName = generateInvoicePDF(invoiceData);

    // Save to history
    saveInvoiceToHistory({
      ...invoiceData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      fileName,
    });
  };

  const formatDate = (val) => {
    if (!val) return '';
    const d = new Date(val);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (val) => {
    if (!val) return '';
    const [h, m] = val.split(':');
    const hr = parseInt(h);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    return `${hr % 12 || 12}:${m} ${ampm}`;
  };

  const resetForm = () => {
    setInvoiceNumber('');
    setDate(new Date().toISOString().slice(0, 10));
    setTime(new Date().toTimeString().slice(0, 5));
    setClientName('');
    setClientAddress('');
    setClientGSTIN('');
    setVehicleNumber('');
    setItems([{ ...emptyItem }]);
    setCgstRate(9);
    setSgstRate(9);
  };

  const handleReDownload = (inv) => {
    generateInvoicePDF(inv);
  };

  // ─── PASSWORD GATE UI ───
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-2xl p-8 w-full max-w-md text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-400/20 to-orange-600/20 flex items-center justify-center">
            <FiLock className="w-10 h-10 text-orange-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Invoice Generator</h2>
          <p className="text-slate-400 mb-6 text-sm">Enter password to access invoice generation</p>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setPwError(''); }}
                placeholder="Enter password..."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 text-center text-lg tracking-widest"
                autoFocus
              />
            </div>
            {pwError && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm">
                {pwError}
              </motion.p>
            )}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2"
            >
              <FiLock className="w-4 h-4" />
              Unlock
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // ─── MAIN INVOICE UI ───
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <FiFileText className="text-orange-400" />
            Invoice Generator
          </h1>
          <p className="text-slate-400 text-sm mt-1">Create and download tax invoices</p>
        </div>
        <button
          onClick={resetForm}
          className="px-4 py-2 text-sm bg-white/5 border border-white/10 rounded-lg text-slate-300 hover:bg-white/10 transition-colors"
        >
          Reset Form
        </button>
      </div>

      {/* Invoice Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-4 sm:p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-400" />
          Invoice Details
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <Field label="Invoice No." value={invoiceNumber} onChange={setInvoiceNumber} placeholder="e.g. 86" />
          <Field label="Date" value={date} onChange={setDate} type="date" />
          <Field label="Time" value={time} onChange={setTime} type="time" />
          <Field label="Vehicle No." value={vehicleNumber} onChange={setVehicleNumber} placeholder="e.g. TN 23 CR 4567" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
          <Field label="Client Name" value={clientName} onChange={setClientName} placeholder="Enter client name" />
          <Field label="Client GSTIN" value={clientGSTIN} onChange={setClientGSTIN} placeholder="e.g. 33XXXXX0000X1ZN" />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-300 mb-1">Client Address</label>
          <textarea
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 text-sm resize-none"
            placeholder="Enter client full address..."
          />
        </div>

        {/* Items Table */}
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-400" />
          Items / Goods
        </h3>

        {/* Items Table - Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-2 px-2 text-slate-400 font-medium w-12">S.No</th>
                <th className="text-left py-2 px-2 text-slate-400 font-medium min-w-[200px]">Description of Goods</th>
                <th className="text-left py-2 px-2 text-slate-400 font-medium w-20">Qty</th>
                <th className="text-left py-2 px-2 text-slate-400 font-medium w-28">HSN Code</th>
                <th className="text-left py-2 px-2 text-slate-400 font-medium w-24">Rate (₹)</th>
                <th className="text-right py-2 px-2 text-slate-400 font-medium w-28">Amount (₹)</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i} className="border-b border-white/5">
                  <td className="py-2 px-2 text-slate-400">{i + 1}</td>
                  <td className="py-1 px-1">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(i, 'description', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none"
                      placeholder="Description..."
                    />
                  </td>
                  <td className="py-1 px-1">
                    <input
                      type="number"
                      value={item.qty}
                      onChange={(e) => updateItem(i, 'qty', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none"
                      placeholder="0"
                      min="0"
                    />
                  </td>
                  <td className="py-1 px-1">
                    <input
                      type="text"
                      value={item.hsnCode}
                      onChange={(e) => updateItem(i, 'hsnCode', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none"
                      placeholder="HSN"
                    />
                  </td>
                  <td className="py-1 px-1">
                    <input
                      type="number"
                      value={item.rate}
                      onChange={(e) => updateItem(i, 'rate', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td className="py-1 px-1">
                    <input
                      type="number"
                      value={item.amount}
                      onChange={(e) => updateItem(i, 'amount', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none text-right"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td className="py-1 px-1">
                    <button
                      onClick={() => removeItem(i)}
                      className={`p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors ${items.length === 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                      disabled={items.length === 1}
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Items Cards - Mobile */}
        <div className="md:hidden space-y-3">
          {items.map((item, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Item {i + 1}</span>
                <button
                  onClick={() => removeItem(i)}
                  className={`p-1.5 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors ${items.length === 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
                  disabled={items.length === 1}
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateItem(i, 'description', e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none"
                placeholder="Description of goods..."
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-500 mb-0.5 block">Qty</label>
                  <input type="number" value={item.qty} onChange={(e) => updateItem(i, 'qty', e.target.value)}
                    className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none" placeholder="0" min="0" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 mb-0.5 block">HSN Code</label>
                  <input type="text" value={item.hsnCode} onChange={(e) => updateItem(i, 'hsnCode', e.target.value)}
                    className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none" placeholder="HSN" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 mb-0.5 block">Rate (₹)</label>
                  <input type="number" value={item.rate} onChange={(e) => updateItem(i, 'rate', e.target.value)}
                    className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none" placeholder="0.00" min="0" step="0.01" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 mb-0.5 block">Amount (₹)</label>
                  <input type="number" value={item.amount} onChange={(e) => updateItem(i, 'amount', e.target.value)}
                    className="w-full px-2 py-2 bg-white/5 border border-white/10 rounded text-white text-sm focus:ring-1 focus:ring-orange-500/30 focus:outline-none text-right font-medium" placeholder="0.00" min="0" step="0.01" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={addItem}
          className="mt-3 px-4 py-2 text-sm text-orange-400 border border-orange-500/30 rounded-lg hover:bg-orange-500/10 transition-colors flex items-center gap-2"
        >
          <FiPlus className="w-4 h-4" /> Add Item
        </button>

        {/* Tax Rates */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-6 max-w-md">
          <Field label="CGST Rate (%)" value={cgstRate} onChange={(v) => setCgstRate(parseFloat(v) || 0)} type="number" />
          <Field label="SGST Rate (%)" value={sgstRate} onChange={(v) => setSgstRate(parseFloat(v) || 0)} type="number" />
        </div>
      </motion.div>

      {/* Totals Preview + Download */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-2xl p-4 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Totals */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              Bill Summary
            </h3>
            <div className="space-y-3">
              <SummaryRow label="Subtotal" value={total} />
              <SummaryRow label={`CGST @ ${cgstRate}%`} value={cgstAmount} />
              <SummaryRow label={`SGST @ ${sgstRate}%`} value={sgstAmount} />
              <div className="border-t border-white/10 pt-3">
                <SummaryRow label="GRAND TOTAL" value={grandTotal} isGrand />
              </div>
              <div className="mt-3 p-3 bg-orange-500/5 border border-orange-500/10 rounded-lg">
                <p className="text-xs text-slate-400">Amount in words:</p>
                <p className="text-sm text-orange-300 font-medium mt-1">{numberToWords(grandTotal)}</p>
              </div>
            </div>
          </div>

          {/* Preview & Download */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
            >
              <FiEye className="w-5 h-5" />
              {showPreview ? 'Hide Preview' : 'Preview Invoice'}
            </button>
            <button
              onClick={handleDownload}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
            >
              <FiDownload className="w-5 h-5" />
              Download Invoice PDF
            </button>
          </div>
        </div>
      </motion.div>

      {/* Invoice Preview */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card rounded-2xl p-4 sm:p-6">
              <div className="bg-white text-black rounded-lg p-4 sm:p-6 max-w-3xl mx-auto text-xs sm:text-sm font-mono">
                {/* Preview Header */}
                <div className="text-center mb-1">
                  <p className="text-xs">GSTIN: 33CEGPV8760N1ZN &nbsp;&nbsp; Cell: 9787976665, 8925675575</p>
                </div>
                <div className="flex items-center justify-center mb-1">
                  <div className="w-10 h-10 rounded-full border-2 border-red-600 flex items-center justify-center mr-2">
                    <span className="text-red-600 font-bold text-xs">RVB</span>
                  </div>
                  <span className="text-xs font-bold">TAX INVOICE</span>
                </div>
                <h2 className="text-center font-bold text-green-800 text-base">SRI VALLIMURUGAN TRANSPORT & SUPPLIERS</h2>
                <p className="text-center text-xs">No. 96, First Floor, Perumal kuppam Road, Erukkambattu Village.</p>
                <p className="text-center text-xs">Katpadi Taluk. Vellore Dt. - 632520</p>
                <p className="text-center text-xs text-red-600 font-bold mt-1">M-Sand, P-Sand, Dust & Blue Metals, Hirer of Tipper & JCB, Hittachi</p>

                <hr className="my-2 border-green-800" />

                <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                  <div>
                    <p><strong>Name:</strong> {clientName || '—'}</p>
                    <p><strong>Address:</strong> {clientAddress || '—'}</p>
                    <p><strong>GSTIN:</strong> {clientGSTIN || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p><strong>Invoice No.:</strong> {invoiceNumber || '—'}</p>
                    <p><strong>Date:</strong> {date ? formatDate(date) : '—'}</p>
                    <p><strong>Time:</strong> {time ? formatTime(time) : '—'}</p>
                    <p><strong>Vehicle No.:</strong> {vehicleNumber || '—'}</p>
                  </div>
                </div>

                <table className="w-full border border-green-800 border-collapse text-xs mb-2">
                  <thead>
                    <tr className="bg-green-50">
                      <th className="border border-green-800 px-1 py-1 w-8">S.No</th>
                      <th className="border border-green-800 px-1 py-1">Description</th>
                      <th className="border border-green-800 px-1 py-1 w-12">Qty</th>
                      <th className="border border-green-800 px-1 py-1 w-16">HSN</th>
                      <th className="border border-green-800 px-1 py-1 w-16">Rate</th>
                      <th className="border border-green-800 px-1 py-1 w-20">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => (
                      <tr key={i}>
                        <td className="border border-green-800 px-1 py-1 text-center">{i + 1}</td>
                        <td className="border border-green-800 px-1 py-1">{item.description || '—'}</td>
                        <td className="border border-green-800 px-1 py-1 text-center">{item.qty || '—'}</td>
                        <td className="border border-green-800 px-1 py-1 text-center">{item.hsnCode || '—'}</td>
                        <td className="border border-green-800 px-1 py-1 text-right">{parseFloat(item.rate) ? parseFloat(item.rate).toFixed(2) : '—'}</td>
                        <td className="border border-green-800 px-1 py-1 text-right">{getAmount(item) > 0 ? getAmount(item).toFixed(2) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="text-right text-xs space-y-1">
                  <p>TOTAL: ₹{total.toFixed(2)}</p>
                  <p>CGST @ {cgstRate}%: ₹{cgstAmount.toFixed(2)}</p>
                  <p>SGST @ {sgstRate}%: ₹{sgstAmount.toFixed(2)}</p>
                  <p className="font-bold text-sm">GRAND TOTAL: ₹{grandTotal.toFixed(2)}</p>
                </div>

                <p className="text-xs mt-2"><strong>Amount:</strong> {numberToWords(grandTotal)}</p>

                <hr className="my-2 border-green-800" />
                <div className="text-xs">
                  <p><strong>Bank:</strong> THE FEDERAL BANK LTD | A/C: 23930200000538 | IFSC: FDRL0002393 | Branch: MATHANDAKUPPAM</p>
                </div>
                <div className="flex justify-between mt-4 text-xs">
                  <p>Customer Sign.</p>
                  <p>Authorised Signatory</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invoice History */}
      {savedInvoices.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl p-4 sm:p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            Recent Invoices
          </h3>

          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-2 px-3 text-slate-400 font-medium">Invoice #</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-medium">Client</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-medium">Vehicle</th>
                  <th className="text-right py-2 px-3 text-slate-400 font-medium">Grand Total</th>
                  <th className="text-left py-2 px-3 text-slate-400 font-medium">Date</th>
                  <th className="text-center py-2 px-3 text-slate-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {savedInvoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-2 px-3">
                      <span className="text-orange-400 font-medium">#{inv.invoiceNumber}</span>
                    </td>
                    <td className="py-2 px-3 text-white">{inv.clientName || '—'}</td>
                    <td className="py-2 px-3 text-slate-300">{inv.vehicleNumber || '—'}</td>
                    <td className="py-2 px-3 text-right text-green-400 font-medium">₹{inv.grandTotal?.toFixed(2)}</td>
                    <td className="py-2 px-3 text-slate-400">{inv.date}</td>
                    <td className="py-2 px-3 text-center">
                      <button
                        onClick={() => handleReDownload(inv)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-orange-400 hover:bg-orange-500/10 transition-colors"
                        title="Re-download PDF"
                      >
                        <FiDownload className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden space-y-3">
            {savedInvoices.map((inv) => (
              <div key={inv.id} className="bg-white/5 border border-white/10 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-orange-400 font-medium text-sm">#{inv.invoiceNumber}</span>
                  <span className="text-green-400 font-bold">₹{inv.grandTotal?.toFixed(2)}</span>
                </div>
                <p className="text-white text-sm">{inv.clientName || '—'}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-slate-500 text-xs">{inv.vehicleNumber || '—'} • {inv.date}</span>
                  <button
                    onClick={() => handleReDownload(inv)}
                    className="p-2 rounded-lg text-slate-400 hover:text-orange-400 hover:bg-orange-500/10 transition-colors"
                  >
                    <FiDownload className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

// ─── Reusable field component ───
function Field({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 text-sm"
        step={type === 'number' ? '0.01' : undefined}
      />
    </div>
  );
}

// ─── Summary row component ───
function SummaryRow({ label, value, isGrand }) {
  return (
    <div className="flex justify-between items-center">
      <span className={`${isGrand ? 'text-white font-bold text-base' : 'text-slate-400 text-sm'}`}>{label}</span>
      <span className={`${isGrand ? 'text-orange-400 font-bold text-xl' : 'text-white font-medium'}`}>
        ₹{value.toFixed(2)}
      </span>
    </div>
  );
}

export default InvoicesPage;
