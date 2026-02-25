import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiPlus, FiSearch, FiCheck, FiX, FiTruck, FiMapPin, FiClock } from 'react-icons/fi';
import api from '../services/api';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import Skeleton from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    clientName: '', clientPhone: '', pickupLocation: '', dropLocation: '',
    loadType: 'M-Sand', loadWeight: 16, distance: 0, scheduledDate: ''
  });

  useEffect(() => { fetchBookings(); }, [page, search, statusFilter]);

  const fetchBookings = async () => {
    try {
      const res = await api.get(`/bookings?page=${page}&search=${search}&status=${statusFilter}`);
      setBookings(res.data.data);
      setTotalPages(res.data.pages);
    } catch {
      setBookings([
        { _id: '1', clientName: 'Ramesh Construction', clientPhone: '9876000001', pickupLocation: 'Katpadi Quarry', dropLocation: 'Vellore Site A', loadType: 'M-Sand', loadWeight: 16, distance: 25, estimatedPrice: 6000, status: 'Delivered', scheduledDate: '2026-02-20', vehicle: { vehicleNumber: 'TN 23 BZ 1001' }, driver: { name: 'Murugan K' } },
        { _id: '2', clientName: 'KVS Builders', clientPhone: '9876000002', pickupLocation: 'Ambur Road', dropLocation: 'Arcot Highway', loadType: 'Blue Metals', loadWeight: 14, distance: 40, estimatedPrice: 10080, status: 'In Transit', scheduledDate: '2026-02-25', vehicle: { vehicleNumber: 'TN 23 BZ 1002' }, driver: { name: 'Selvam R' } },
        { _id: '3', clientName: 'Sri Lakshmi Foundations', clientPhone: '9876000003', pickupLocation: 'Walajah', dropLocation: 'Ranipet', loadType: 'P-Sand', loadWeight: 16, distance: 30, estimatedPrice: 7680, status: 'Pending', scheduledDate: '2026-02-28' },
        { _id: '4', clientName: 'Arun Constructions', clientPhone: '9876000004', pickupLocation: 'Gudiyattam', dropLocation: 'Vaniyambadi', loadType: 'Dust', loadWeight: 16, distance: 20, estimatedPrice: 3840, status: 'Approved', scheduledDate: '2026-03-01', vehicle: { vehicleNumber: 'TN 23 BZ 1004' } },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = {
    'Pending': 'bg-yellow-500/20 text-yellow-400', 'Approved': 'bg-blue-500/20 text-blue-400',
    'Rejected': 'bg-red-500/20 text-red-400', 'In Transit': 'bg-purple-500/20 text-purple-400',
    'Delivered': 'bg-green-500/20 text-green-400', 'Cancelled': 'bg-gray-500/20 text-gray-400',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bookings', form);
      toast.success('Booking created');
      setModalOpen(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchBookings();
    } catch { toast.error('Update failed'); }
  };

  const estimatedPrice = form.distance && form.loadWeight
    ? Math.round(form.distance * form.loadWeight * 15)
    : 0;

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm";
  const statuses = ['', 'Pending', 'Approved', 'In Transit', 'Delivered', 'Rejected', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FiCalendar className="text-accent" /> Booking Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage transport bookings and trip status</p>
        </div>
        <button onClick={() => setModalOpen(true)}
          className="px-5 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold flex items-center gap-2">
          <FiPlus /> New Booking
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <FiSearch className="absolute left-3 top-3 text-gray-500" size={16} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by client name..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm" />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm">
          {statuses.map(s => <option key={s} value={s} className="bg-gray-800">{s || 'All Status'}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b, i) => (
            <motion.div key={b._id} className="glass-card p-5"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-white">{b.clientName}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor[b.status]}`}>{b.status}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <FiMapPin className="text-green-400" size={14} />
                      <span className="text-gray-400">{b.pickupLocation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiMapPin className="text-red-400" size={14} />
                      <span className="text-gray-400">{b.dropLocation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiTruck className="text-blue-400" size={14} />
                      <span className="text-gray-400">{b.loadType} — {b.loadWeight}T</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiClock className="text-yellow-400" size={14} />
                      <span className="text-gray-400">{new Date(b.scheduledDate).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                  <div className="mt-2 text-sm">
                    <span className="text-accent font-bold">₹{b.estimatedPrice?.toLocaleString()}</span>
                    <span className="text-gray-500 ml-2">• {b.distance}km</span>
                    {b.vehicle && <span className="text-gray-500 ml-2">• {b.vehicle.vehicleNumber}</span>}
                    {b.driver && <span className="text-gray-500 ml-2">• {b.driver.name}</span>}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {b.status === 'Pending' && (
                    <>
                      <button onClick={() => handleStatusUpdate(b._id, 'Approved')}
                        className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 text-sm hover:bg-green-500/30 transition flex items-center gap-1">
                        <FiCheck size={14} /> Approve
                      </button>
                      <button onClick={() => handleStatusUpdate(b._id, 'Rejected')}
                        className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition flex items-center gap-1">
                        <FiX size={14} /> Reject
                      </button>
                    </>
                  )}
                  {b.status === 'Approved' && (
                    <button onClick={() => handleStatusUpdate(b._id, 'In Transit')}
                      className="px-4 py-2 rounded-lg bg-purple-500/20 text-purple-400 text-sm hover:bg-purple-500/30 transition">
                      Start Trip
                    </button>
                  )}
                  {b.status === 'In Transit' && (
                    <button onClick={() => handleStatusUpdate(b._id, 'Delivered')}
                      className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 text-sm hover:bg-green-500/30 transition">
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Booking" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Client Name *</label>
              <input value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Phone *</label>
              <input value={form.clientPhone} onChange={e => setForm({ ...form, clientPhone: e.target.value })} className={inputClass} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Pickup Location *</label>
              <input value={form.pickupLocation} onChange={e => setForm({ ...form, pickupLocation: e.target.value })} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Drop Location *</label>
              <input value={form.dropLocation} onChange={e => setForm({ ...form, dropLocation: e.target.value })} className={inputClass} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Load Type *</label>
              <select value={form.loadType} onChange={e => setForm({ ...form, loadType: e.target.value })} className={inputClass}>
                {['M-Sand', 'P-Sand', 'Dust', 'Blue Metals', 'Gravel', 'Cement', 'Other'].map(t => (
                  <option key={t} value={t} className="bg-gray-800">{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Weight (Tonnes)</label>
              <input type="number" value={form.loadWeight} onChange={e => setForm({ ...form, loadWeight: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Distance (km)</label>
              <input type="number" value={form.distance} onChange={e => setForm({ ...form, distance: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Scheduled Date *</label>
            <input type="date" value={form.scheduledDate} onChange={e => setForm({ ...form, scheduledDate: e.target.value })} className={inputClass} required />
          </div>
          {estimatedPrice > 0 && (
            <div className="p-4 rounded-xl bg-accent/10 border border-accent/30">
              <p className="text-accent text-sm">Estimated Price: <span className="text-2xl font-bold">₹{estimatedPrice.toLocaleString()}</span></p>
            </div>
          )}
          <button type="submit" className="w-full py-3 rounded-xl gradient-accent text-white font-semibold hover:opacity-90 transition">
            Create Booking
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default BookingsPage;
