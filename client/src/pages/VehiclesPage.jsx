import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTruck, FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertCircle } from 'react-icons/fi';
import api from '../services/api';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import Skeleton from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    vehicleNumber: '', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16,
    insuranceExpiry: '', fitnessExpiry: '', status: 'Available', fuelAverage: 4
  });

  useEffect(() => { fetchVehicles(); }, [page, search]);

  const fetchVehicles = async () => {
    try {
      const res = await api.get(`/vehicles?page=${page}&search=${search}&limit=10`);
      setVehicles(res.data.data);
      setTotalPages(res.data.pages);
    } catch {
      // Demo data
      setVehicles([
        { _id: '1', vehicleNumber: 'TN 23 BZ 1001', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'Available', fuelAverage: 4, insuranceExpiry: '2026-08-15', fitnessExpiry: '2026-12-01', totalTrips: 45, totalKm: 12500, isInsuranceExpiring: false, isFitnessExpiring: false },
        { _id: '2', vehicleNumber: 'TN 23 BZ 1002', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'On Trip', fuelAverage: 3.8, insuranceExpiry: '2026-03-10', fitnessExpiry: '2026-06-20', totalTrips: 62, totalKm: 18200, isInsuranceExpiring: true, isFitnessExpiring: false },
        { _id: '3', vehicleNumber: 'TN 23 BZ 1003', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'Maintenance', fuelAverage: 4.2, insuranceExpiry: '2026-09-25', fitnessExpiry: '2026-11-15', totalTrips: 38, totalKm: 10800, isInsuranceExpiring: false, isFitnessExpiring: false },
        { _id: '4', vehicleNumber: 'TN 23 BZ 1004', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'Available', fuelAverage: 4.1, insuranceExpiry: '2027-01-10', fitnessExpiry: '2027-03-20', totalTrips: 55, totalKm: 15600, isInsuranceExpiring: false, isFitnessExpiring: false },
        { _id: '5', vehicleNumber: 'TN 23 BZ 1005', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'Available', fuelAverage: 3.9, insuranceExpiry: '2026-07-18', fitnessExpiry: '2026-10-05', totalTrips: 41, totalKm: 11200, isInsuranceExpiring: false, isFitnessExpiring: false },
        { _id: '6', vehicleNumber: 'TN 23 BZ 1006', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'On Trip', fuelAverage: 4.0, insuranceExpiry: '2026-05-22', fitnessExpiry: '2026-08-30', totalTrips: 50, totalKm: 14300, isInsuranceExpiring: false, isFitnessExpiring: false },
        { _id: '7', vehicleNumber: 'TN 23 BZ 1007', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16, status: 'Available', fuelAverage: 4.3, insuranceExpiry: '2026-11-12', fitnessExpiry: '2027-02-28', totalTrips: 33, totalKm: 9400, isInsuranceExpiring: false, isFitnessExpiring: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = {
    'Available': 'bg-green-500/20 text-green-400 border-green-500/30',
    'On Trip': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Maintenance': 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/vehicles/${editing._id}`, form);
        toast.success('Vehicle updated');
      } else {
        await api.post('/vehicles', form);
        toast.success('Vehicle added');
      }
      setModalOpen(false);
      setEditing(null);
      resetForm();
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      toast.success('Vehicle deleted');
      fetchVehicles();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const openEdit = (vehicle) => {
    setEditing(vehicle);
    setForm({
      vehicleNumber: vehicle.vehicleNumber,
      modelName: vehicle.modelName,
      loadCapacity: vehicle.loadCapacity,
      insuranceExpiry: vehicle.insuranceExpiry?.substring(0, 10),
      fitnessExpiry: vehicle.fitnessExpiry?.substring(0, 10),
      status: vehicle.status,
      fuelAverage: vehicle.fuelAverage,
    });
    setModalOpen(true);
  };

  const resetForm = () => {
    setForm({
      vehicleNumber: '', modelName: 'BharatBenz 10-Wheel Tipper', loadCapacity: 16,
      insuranceExpiry: '', fitnessExpiry: '', status: 'Available', fuelAverage: 4
    });
  };

  const inputClass = "w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FiTruck className="text-accent" /> Fleet Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage your BharatBenz 10-wheel tipper fleet</p>
        </div>
        <button onClick={() => { resetForm(); setEditing(null); setModalOpen(true); }}
          className="px-5 py-2.5 rounded-xl gradient-accent text-white text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition">
          <FiPlus /> Add Vehicle
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <FiSearch className="absolute left-3 top-3 text-gray-500" size={16} />
        <input
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by vehicle number..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm"
        />
      </div>

      {/* Vehicle Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v, i) => (
            <motion.div
              key={v._id}
              className="glass-card p-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-white">{v.vehicleNumber}</h3>
                  <p className="text-gray-400 text-xs">{v.modelName}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColor[v.status]}`}>
                  {v.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                <div>
                  <span className="text-gray-500 text-xs">Load Capacity</span>
                  <p className="text-white font-medium">{v.loadCapacity} Tonnes</p>
                </div>
                <div>
                  <span className="text-gray-500 text-xs">Fuel Average</span>
                  <p className="text-white font-medium">{v.fuelAverage} km/L</p>
                </div>
                <div>
                  <span className="text-gray-500 text-xs">Total Trips</span>
                  <p className="text-white font-medium">{v.totalTrips || 0}</p>
                </div>
                <div>
                  <span className="text-gray-500 text-xs">Total Km</span>
                  <p className="text-white font-medium">{v.totalKm?.toLocaleString() || 0}</p>
                </div>
              </div>

              {(v.isInsuranceExpiring || v.isFitnessExpiring) && (
                <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <FiAlertCircle className="text-yellow-400" size={14} />
                  <span className="text-yellow-400 text-xs">Document expiring soon</span>
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => openEdit(v)}
                  className="flex-1 py-2 rounded-lg glass text-sm text-gray-300 hover:text-white hover:bg-white/10 transition flex items-center justify-center gap-1">
                  <FiEdit2 size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(v._id)}
                  className="py-2 px-3 rounded-lg glass text-sm text-red-400 hover:bg-red-500/10 transition">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} title={editing ? 'Edit Vehicle' : 'Add Vehicle'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Vehicle Number *</label>
              <input value={form.vehicleNumber} onChange={e => setForm({ ...form, vehicleNumber: e.target.value })}
                className={inputClass} placeholder="TN 23 BZ 1001" required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Model Name</label>
              <input value={form.modelName} onChange={e => setForm({ ...form, modelName: e.target.value })}
                className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Load Capacity (Tonnes)</label>
              <input type="number" value={form.loadCapacity} onChange={e => setForm({ ...form, loadCapacity: e.target.value })}
                className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Fuel Average (km/L)</label>
              <input type="number" step="0.1" value={form.fuelAverage} onChange={e => setForm({ ...form, fuelAverage: e.target.value })}
                className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Insurance Expiry *</label>
              <input type="date" value={form.insuranceExpiry} onChange={e => setForm({ ...form, insuranceExpiry: e.target.value })}
                className={inputClass} required />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Fitness Expiry *</label>
              <input type="date" value={form.fitnessExpiry} onChange={e => setForm({ ...form, fitnessExpiry: e.target.value })}
                className={inputClass} required />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Status</label>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
              className={inputClass}>
              <option value="Available" className="bg-gray-800">Available</option>
              <option value="On Trip" className="bg-gray-800">On Trip</option>
              <option value="Maintenance" className="bg-gray-800">Maintenance</option>
            </select>
          </div>
          <button type="submit" className="w-full py-3 rounded-xl gradient-accent text-white font-semibold hover:opacity-90 transition">
            {editing ? 'Update Vehicle' : 'Add Vehicle'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default VehiclesPage;
