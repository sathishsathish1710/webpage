import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTool, FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertTriangle } from 'react-icons/fi';
import api from '../services/api';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import Skeleton from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

const MaintenancePage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    vehicle: '', type: 'General Service', description: '', cost: 0,
    serviceDate: '', nextServiceDate: '', odometerReading: 0, mechanic: '', garage: '', status: 'Scheduled'
  });

  useEffect(() => { fetchRecords(); }, [page]);

  const fetchRecords = async () => {
    try {
      const res = await api.get(`/maintenance?page=${page}`);
      setRecords(res.data.data);
      setTotalPages(res.data.pages);
    } catch {
      setRecords([
        { _id: '1', vehicle: { vehicleNumber: 'TN 23 BZ 1001' }, type: 'Oil Change', description: 'Engine oil + filter change', cost: 8500, serviceDate: '2026-02-10', nextServiceDate: '2026-05-10', status: 'Completed', mechanic: 'Bala Motors' },
        { _id: '2', vehicle: { vehicleNumber: 'TN 23 BZ 1003' }, type: 'Tyre Replacement', description: 'Rear left tyre replacement', cost: 18000, serviceDate: '2026-02-20', nextServiceDate: '2027-02-20', status: 'In Progress', mechanic: 'MRF Service' },
        { _id: '3', vehicle: { vehicleNumber: 'TN 23 BZ 1002' }, type: 'Brake Service', description: 'Brake pad replacement and drum cleaning', cost: 12000, serviceDate: '2026-03-01', nextServiceDate: '2026-09-01', status: 'Scheduled', mechanic: 'Truck Care' },
        { _id: '4', vehicle: { vehicleNumber: 'TN 23 BZ 1005' }, type: 'General Service', description: 'Full service with diagnostic check', cost: 6500, serviceDate: '2026-01-15', nextServiceDate: '2026-04-15', status: 'Completed', mechanic: 'BharatBenz Service' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = {
    'Scheduled': 'bg-yellow-500/20 text-yellow-400',
    'In Progress': 'bg-blue-500/20 text-blue-400',
    'Completed': 'bg-green-500/20 text-green-400',
  };

  const typeIcon = {
    'Oil Change': '🛢️', 'Tyre Replacement': '🔧', 'Engine Repair': '⚙️',
    'Brake Service': '🔩', 'General Service': '🔧', 'Body Work': '🏗️',
    'Electrical': '⚡', 'Other': '🔧'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/maintenance/${editing._id}`, form);
        toast.success('Record updated');
      } else {
        await api.post('/maintenance', form);
        toast.success('Maintenance scheduled');
      }
      setModalOpen(false);
      setEditing(null);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    try {
      await api.delete(`/maintenance/${id}`);
      toast.success('Deleted');
      fetchRecords();
    } catch { toast.error('Delete failed'); }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm";
  const types = ['Oil Change', 'Tyre Replacement', 'Engine Repair', 'Brake Service', 'General Service', 'Body Work', 'Electrical', 'Other'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FiTool className="text-accent" /> Maintenance Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">Service reminders, logs, and cost tracking</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ vehicle: '', type: 'General Service', description: '', cost: 0, serviceDate: '', nextServiceDate: '', odometerReading: 0, mechanic: '', garage: '', status: 'Scheduled' }); setModalOpen(true); }}
          className="px-5 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold flex items-center gap-2">
          <FiPlus /> Add Record
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : (
        <div className="space-y-4">
          {records.map((r, i) => (
            <motion.div key={r._id} className="glass-card p-5"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="text-3xl">{typeIcon[r.type] || '🔧'}</div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-white font-bold">{r.type}</h3>
                      <span className={`px-3 py-0.5 rounded-full text-xs ${statusColor[r.status]}`}>{r.status}</span>
                    </div>
                    <p className="text-gray-400 text-sm">{r.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 mt-2">
                      <span>Vehicle: {r.vehicle?.vehicleNumber}</span>
                      <span>Date: {new Date(r.serviceDate).toLocaleDateString('en-IN')}</span>
                      {r.nextServiceDate && <span className="text-yellow-400">Next: {new Date(r.nextServiceDate).toLocaleDateString('en-IN')}</span>}
                      {r.mechanic && <span>Mechanic: {r.mechanic}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-accent text-lg font-bold">₹{r.cost?.toLocaleString()}</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => { setEditing(r); setForm({ ...r, vehicle: r.vehicle?._id || '', serviceDate: r.serviceDate?.substring(0, 10), nextServiceDate: r.nextServiceDate?.substring(0, 10) }); setModalOpen(true); }}
                      className="p-2 rounded-lg glass text-gray-300 hover:text-white transition">
                      <FiEdit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(r._id)} className="p-2 rounded-lg glass text-red-400 hover:bg-red-500/10 transition">
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} title={editing ? 'Edit Maintenance' : 'Schedule Maintenance'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Vehicle ID *</label>
              <input value={form.vehicle} onChange={e => setForm({ ...form, vehicle: e.target.value })} className={inputClass} placeholder="Vehicle ID" required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Type *</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={inputClass}>
                {types.map(t => <option key={t} value={t} className="bg-gray-800">{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Description *</label>
            <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={inputClass} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Cost (₹) *</label>
              <input type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Service Date *</label>
              <input type="date" value={form.serviceDate} onChange={e => setForm({ ...form, serviceDate: e.target.value })} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Next Service Date</label>
              <input type="date" value={form.nextServiceDate} onChange={e => setForm({ ...form, nextServiceDate: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Mechanic</label>
              <input value={form.mechanic} onChange={e => setForm({ ...form, mechanic: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className={inputClass}>
                {['Scheduled', 'In Progress', 'Completed'].map(s => <option key={s} value={s} className="bg-gray-800">{s}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-xl gradient-accent text-white font-semibold hover:opacity-90">
            {editing ? 'Update Record' : 'Schedule Maintenance'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default MaintenancePage;
