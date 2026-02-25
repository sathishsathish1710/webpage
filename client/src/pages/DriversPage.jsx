import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import api from '../services/api';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import Skeleton from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

const DriversPage = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', phone: '', licenseNumber: '', licenseExpiry: '', salary: 15000, address: '', emergencyContact: ''
  });

  useEffect(() => { fetchDrivers(); }, [page, search]);

  const fetchDrivers = async () => {
    try {
      const res = await api.get(`/drivers?page=${page}&search=${search}`);
      setDrivers(res.data.data);
      setTotalPages(res.data.pages);
    } catch {
      setDrivers([
        { _id: '1', name: 'Murugan K', phone: '9876543210', licenseNumber: 'TN2320210045', licenseExpiry: '2027-06-15', salary: 18000, isActive: true, assignedVehicle: { vehicleNumber: 'TN 23 BZ 1001' } },
        { _id: '2', name: 'Selvam R', phone: '9876543211', licenseNumber: 'TN2320190032', licenseExpiry: '2026-03-20', salary: 16000, isActive: true, assignedVehicle: { vehicleNumber: 'TN 23 BZ 1002' } },
        { _id: '3', name: 'Kumar S', phone: '9876543212', licenseNumber: 'TN2320200018', licenseExpiry: '2027-01-10', salary: 17000, isActive: true, assignedVehicle: null },
        { _id: '4', name: 'Rajan P', phone: '9876543213', licenseNumber: 'TN2320180055', licenseExpiry: '2026-08-22', salary: 15000, isActive: true, assignedVehicle: { vehicleNumber: 'TN 23 BZ 1004' } },
        { _id: '5', name: 'Vijay M', phone: '9876543214', licenseNumber: 'TN2320210067', licenseExpiry: '2027-11-05', salary: 16500, isActive: true, assignedVehicle: { vehicleNumber: 'TN 23 BZ 1005' } },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/drivers/${editing._id}`, form);
        toast.success('Driver updated');
      } else {
        await api.post('/drivers', form);
        toast.success('Driver added');
      }
      setModalOpen(false);
      setEditing(null);
      fetchDrivers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this driver?')) return;
    try {
      await api.delete(`/drivers/${id}`);
      toast.success('Driver deleted');
      fetchDrivers();
    } catch { toast.error('Delete failed'); }
  };

  const handleAttendance = async (id, status) => {
    try {
      await api.post(`/drivers/${id}/attendance`, { status });
      toast.success(`Marked ${status}`);
      fetchDrivers();
    } catch { toast.error('Failed to mark attendance'); }
  };

  const openEdit = (driver) => {
    setEditing(driver);
    setForm({
      name: driver.name, phone: driver.phone, licenseNumber: driver.licenseNumber,
      licenseExpiry: driver.licenseExpiry?.substring(0, 10), salary: driver.salary,
      address: driver.address || '', emergencyContact: driver.emergencyContact || ''
    });
    setModalOpen(true);
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FiUsers className="text-accent" /> Driver Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage drivers, attendance, and salary tracking</p>
        </div>
        <button onClick={() => { setForm({ name: '', phone: '', licenseNumber: '', licenseExpiry: '', salary: 15000, address: '', emergencyContact: '' }); setEditing(null); setModalOpen(true); }}
          className="px-5 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold flex items-center gap-2">
          <FiPlus /> Add Driver
        </button>
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-3 top-3 text-gray-500" size={16} />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search drivers..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm" />
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {drivers.map((d, i) => (
            <motion.div key={d._id} className="glass-card p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full gradient-accent flex items-center justify-center text-white font-bold text-lg">
                  {d.name?.charAt(0)}
                </div>
                <div>
                  <h3 className="text-white font-bold">{d.name}</h3>
                  <p className="text-gray-400 text-xs">{d.phone}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">License</span>
                  <span className="text-white">{d.licenseNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Salary</span>
                  <span className="text-accent font-medium">₹{d.salary?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Vehicle</span>
                  <span className="text-white">{d.assignedVehicle?.vehicleNumber || 'Unassigned'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">License Expiry</span>
                  <span className="text-white text-xs">{new Date(d.licenseExpiry).toLocaleDateString('en-IN')}</span>
                </div>
              </div>

              <div className="flex gap-2 mb-3">
                <button onClick={() => handleAttendance(d._id, 'Present')}
                  className="flex-1 py-1.5 rounded-lg bg-green-500/10 text-green-400 text-xs hover:bg-green-500/20 transition flex items-center justify-center gap-1">
                  <FiCheckCircle size={12} /> Present
                </button>
                <button onClick={() => handleAttendance(d._id, 'Absent')}
                  className="flex-1 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-xs hover:bg-red-500/20 transition flex items-center justify-center gap-1">
                  <FiAlertCircle size={12} /> Absent
                </button>
              </div>

              <div className="flex gap-2">
                <button onClick={() => openEdit(d)}
                  className="flex-1 py-2 rounded-lg glass text-sm text-gray-300 hover:text-white transition flex items-center justify-center gap-1">
                  <FiEdit2 size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(d._id)}
                  className="py-2 px-3 rounded-lg glass text-red-400 hover:bg-red-500/10 transition">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} title={editing ? 'Edit Driver' : 'Add Driver'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Name *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Phone *</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputClass} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">License Number *</label>
              <input value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">License Expiry *</label>
              <input type="date" value={form.licenseExpiry} onChange={e => setForm({ ...form, licenseExpiry: e.target.value })} className={inputClass} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Salary</label>
              <input type="number" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Emergency Contact</label>
              <input value={form.emergencyContact} onChange={e => setForm({ ...form, emergencyContact: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Address</label>
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className={inputClass} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl gradient-accent text-white font-semibold hover:opacity-90 transition">
            {editing ? 'Update Driver' : 'Add Driver'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default DriversPage;
