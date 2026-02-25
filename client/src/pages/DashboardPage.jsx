import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  FiTruck, FiUsers, FiCalendar, FiDollarSign,
  FiDroplet, FiTool, FiAlertTriangle, FiTrendingUp
} from 'react-icons/fi';
import api from '../services/api';
import Skeleton from '../components/ui/Skeleton';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      // Use demo data if API fails
      setData(getDemoData());
    } finally {
      setLoading(false);
    }
  };

  const getDemoData = () => ({
    stats: {
      totalVehicles: 7, availableVehicles: 4, onTripVehicles: 2, totalDrivers: 7,
      activeTrips: 3, totalBookings: 156, pendingBookings: 5,
      totalRevenue: 2450000, totalFuelExpense: 890000, totalMaintenanceCost: 340000
    },
    charts: {
      monthlyRevenue: MONTHS.map((m, i) => ({ _id: { month: i + 1 }, revenue: Math.floor(150000 + Math.random() * 200000) })),
      monthlyFuel: MONTHS.map((m, i) => ({ _id: { month: i + 1 }, expense: Math.floor(50000 + Math.random() * 80000) })),
      vehicleUsage: [
        { _id: 'Available', count: 4 }, { _id: 'On Trip', count: 2 }, { _id: 'Maintenance', count: 1 }
      ]
    },
    recentBookings: [],
    alerts: { expiryAlerts: [], licenseAlerts: [] }
  });

  const formatCurrency = (val) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
    return `₹${val}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const revenueData = (data?.charts?.monthlyRevenue || []).map(d => ({
    name: MONTHS[(d._id?.month || 1) - 1],
    revenue: d.revenue || 0
  }));
  const fuelData = (data?.charts?.monthlyFuel || []).map(d => ({
    name: MONTHS[(d._id?.month || 1) - 1],
    expense: d.expense || 0
  }));
  const vehicleUsage = (data?.charts?.vehicleUsage || []).map(d => ({
    name: d._id, value: d.count
  }));

  // Combined expense vs profit
  const combinedData = revenueData.map((r, i) => ({
    name: r.name,
    revenue: r.revenue,
    expense: fuelData[i]?.expense || 0,
    profit: r.revenue - (fuelData[i]?.expense || 0)
  }));

  const statCards = [
    { icon: FiTruck, label: 'Total Vehicles', value: stats.totalVehicles, color: 'from-blue-500 to-blue-700' },
    { icon: FiCalendar, label: 'Active Trips', value: stats.activeTrips, color: 'from-green-500 to-green-700' },
    { icon: FiDollarSign, label: 'Monthly Revenue', value: formatCurrency(stats.totalRevenue), color: 'from-orange-500 to-orange-700' },
    { icon: FiDroplet, label: 'Fuel Expense', value: formatCurrency(stats.totalFuelExpense), color: 'from-red-500 to-red-700' },
    { icon: FiTool, label: 'Maintenance Cost', value: formatCurrency(stats.totalMaintenanceCost), color: 'from-purple-500 to-purple-700' },
    { icon: FiUsers, label: 'Total Drivers', value: stats.totalDrivers, color: 'from-teal-500 to-teal-700' },
    { icon: FiCalendar, label: 'Total Bookings', value: stats.totalBookings, color: 'from-indigo-500 to-indigo-700' },
    { icon: FiAlertTriangle, label: 'Pending Bookings', value: stats.pendingBookings, color: 'from-yellow-500 to-yellow-700' },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial="hidden" animate="visible" variants={fadeIn}>
        <h1 className="text-2xl font-extrabold text-white mb-1">Dashboard Overview</h1>
        <p className="text-gray-400 text-sm">Sri Vallimurugan Transport & Suppliers — Real-time fleet analytics</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            className="glass-card p-3 sm:p-5 flex items-center gap-3 sm:gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center flex-shrink-0`}>
              <card.icon className="text-white" size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-gray-400 text-[10px] sm:text-xs truncate">{card.label}</p>
              <p className="text-lg sm:text-xl font-bold text-white truncate">{card.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Monthly Revenue Bar Chart */}
        <motion.div className="glass-card p-4 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <FiTrendingUp className="text-accent" /> Monthly Revenue
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={v => `₹${(v/1000)}K`} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                labelStyle={{ color: '#fff' }}
                formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
              />
              <Bar dataKey="revenue" fill="#f97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Expense vs Profit Line Chart */}
        <motion.div className="glass-card p-4 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <FiDollarSign className="text-green-400" /> Revenue vs Expense
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={v => `₹${(v/1000)}K`} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                labelStyle={{ color: '#fff' }}
                formatter={(v) => [`₹${v.toLocaleString('en-IN')}`]}
              />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Vehicle Usage Pie Chart */}
        <motion.div className="glass-card p-4 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <FiTruck className="text-blue-400" /> Vehicle Usage
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={vehicleUsage} cx="50%" cy="50%" innerRadius={50} outerRadius={90}
                paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {vehicleUsage.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Fuel Expense Chart */}
        <motion.div className="glass-card p-4 sm:p-6 lg:col-span-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <FiDroplet className="text-red-400" /> Monthly Fuel Expense
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={fuelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={v => `₹${(v/1000)}K`} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }}
                formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Fuel Cost']}
              />
              <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Alerts */}
      {(data?.alerts?.expiryAlerts?.length > 0 || data?.alerts?.licenseAlerts?.length > 0) && (
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <FiAlertTriangle className="text-yellow-400" /> Expiry Alerts
          </h3>
          <div className="space-y-2">
            {data?.alerts?.expiryAlerts?.map((a, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <span className="text-sm text-white">{a.vehicleNumber}</span>
                <span className="text-xs text-yellow-400">
                  Insurance: {new Date(a.insuranceExpiry).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
            {data?.alerts?.licenseAlerts?.map((a, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <span className="text-sm text-white">{a.name}</span>
                <span className="text-xs text-orange-400">
                  License: {new Date(a.licenseExpiry).toLocaleDateString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default DashboardPage;
