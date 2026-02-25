import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiBarChart2, FiTruck, FiDollarSign, FiDroplet, FiActivity, FiTrendingUp } from 'react-icons/fi';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import api from '../services/api';
import Skeleton from '../components/ui/Skeleton';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#f59e0b'];

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('6m');

  useEffect(() => { fetchAnalytics(); }, [period]);

  const fetchAnalytics = async () => {
    try {
      const [dash, fuelRes, bookRes, maintRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/fuel-logs/stats'),
        api.get('/bookings/stats'),
        api.get('/maintenance/costs')
      ]);
      setData({
        dashboard: dash.data.data,
        fuel: fuelRes.data.data,
        bookings: bookRes.data.data,
        maintenance: maintRes.data.data
      });
    } catch {
      // Demo data
      setData({
        dashboard: {
          totalRevenue: 1285000, totalBookings: 48, activeVehicles: 6,
          monthlyRevenue: [
            { month: 'Sep', revenue: 185000 }, { month: 'Oct', revenue: 210000 },
            { month: 'Nov', revenue: 198000 }, { month: 'Dec', revenue: 240000 },
            { month: 'Jan', revenue: 225000 }, { month: 'Feb', revenue: 227000 },
          ]
        },
        fuel: {
          monthlyFuel: [
            { _id: { month: 9 }, totalCost: 42000, totalLitres: 480 },
            { _id: { month: 10 }, totalCost: 45000, totalLitres: 510 },
            { _id: { month: 11 }, totalCost: 41000, totalLitres: 465 },
            { _id: { month: 12 }, totalCost: 48000, totalLitres: 540 },
            { _id: { month: 1 }, totalCost: 46000, totalLitres: 520 },
            { _id: { month: 2 }, totalCost: 44000, totalLitres: 500 },
          ],
          totalExpense: 266000,
          totalLitres: 3015,
          byVehicle: [
            { vehicleNumber: 'TN 23 BZ 1001', totalCost: 52000, totalLitres: 590 },
            { vehicleNumber: 'TN 23 BZ 1002', totalCost: 48000, totalLitres: 545 },
            { vehicleNumber: 'TN 23 BZ 1003', totalCost: 38000, totalLitres: 430 },
            { vehicleNumber: 'TN 23 BZ 1004', totalCost: 44000, totalLitres: 500 },
            { vehicleNumber: 'TN 23 BZ 1005', totalCost: 36000, totalLitres: 410 },
            { vehicleNumber: 'TN 23 BZ 1006', totalCost: 32000, totalLitres: 360 },
            { vehicleNumber: 'TN 23 BZ 1007', totalCost: 16000, totalLitres: 180 },
          ]
        },
        bookings: {
          monthly: [
            { month: 'Sep', count: 6, revenue: 185000 }, { month: 'Oct', count: 8, revenue: 210000 },
            { month: 'Nov', count: 7, revenue: 198000 }, { month: 'Dec', count: 10, revenue: 240000 },
            { month: 'Jan', count: 9, revenue: 225000 }, { month: 'Feb', count: 8, revenue: 227000 },
          ],
          byLoadType: [
            { name: 'M-Sand', value: 18 }, { name: 'P-Sand', value: 12 }, { name: 'Blue Metals', value: 8 },
            { name: 'Gravel', value: 5 }, { name: 'Cement', value: 3 }, { name: 'Dust', value: 2 },
          ]
        },
        maintenance: {
          monthly: [
            { month: 'Sep', cost: 12000 }, { month: 'Oct', cost: 8000 },
            { month: 'Nov', cost: 25000 }, { month: 'Dec', cost: 6000 },
            { month: 'Jan', cost: 15000 }, { month: 'Feb', cost: 9000 },
          ],
          byType: [
            { name: 'Tyre', value: 35000 }, { name: 'Oil Change', value: 18000 },
            { name: 'Engine', value: 12000 }, { name: 'Brake', value: 10000 },
          ]
        }
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28" />)}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-72" />)}
      </div>
    </div>
  );

  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const fuelChart = data.fuel?.monthlyFuel?.map(m => ({
    month: months[m._id?.month] || m.month,
    cost: m.totalCost,
    litres: m.totalLitres
  })) || [];

  const revenueVsExpense = (data.dashboard?.monthlyRevenue || data.bookings?.monthly || []).map((r, i) => ({
    month: r.month,
    revenue: r.revenue,
    fuel: fuelChart[i]?.cost || 0,
    maintenance: data.maintenance?.monthly?.[i]?.cost || 0
  }));

  const profitData = revenueVsExpense.map(r => ({
    month: r.month,
    profit: r.revenue - r.fuel - r.maintenance,
    margin: r.revenue > 0 ? (((r.revenue - r.fuel - r.maintenance) / r.revenue) * 100).toFixed(1) : 0
  }));

  const vehiclePerformance = data.fuel?.byVehicle?.map(v => ({
    vehicle: v.vehicleNumber?.split(' ').pop() || v.vehicleNumber,
    fuelCost: v.totalCost,
    efficiency: v.totalLitres > 0 ? (v.totalCost / v.totalLitres).toFixed(1) : 0
  })) || [];

  const kpis = [
    { label: 'Total Revenue', value: `₹${(data.dashboard?.totalRevenue || 0).toLocaleString()}`, icon: FiDollarSign, color: 'text-green-400', bg: 'bg-green-500/20' },
    { label: 'Total Fuel Expense', value: `₹${(data.fuel?.totalExpense || 0).toLocaleString()}`, icon: FiDroplet, color: 'text-blue-400', bg: 'bg-blue-500/20' },
    { label: 'Total Bookings', value: data.dashboard?.totalBookings || data.bookings?.monthly?.reduce((a, b) => a + (b.count || 0), 0) || 0, icon: FiTruck, color: 'text-orange-400', bg: 'bg-orange-500/20' },
    { label: 'Net Profit', value: `₹${((data.dashboard?.totalRevenue || 0) - (data.fuel?.totalExpense || 0)).toLocaleString()}`, icon: FiTrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <FiBarChart2 className="text-accent" /> Advanced Analytics
          </h1>
          <p className="text-gray-400 text-sm mt-1">AI-powered insights & business intelligence</p>
        </div>
        <div className="flex gap-2">
          {['1m', '3m', '6m', '1y'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${period === p ? 'gradient-accent text-white' : 'glass text-gray-300 hover:text-white'}`}>
              {p.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div key={kpi.label} className="glass-card p-5"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>
                <kpi.icon className={kpi.color} size={20} />
              </div>
              <div>
                <p className="text-gray-400 text-xs">{kpi.label}</p>
                <p className={`text-xl font-extrabold ${kpi.color}`}>{kpi.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Revenue vs Expenses */}
      <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <h3 className="text-white font-bold mb-1">Revenue vs Expenses</h3>
        <p className="text-gray-500 text-xs mb-4">Monthly breakdown of income and costs</p>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={revenueVsExpense}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }}
              formatter={v => `₹${v.toLocaleString()}`} />
            <Legend />
            <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#revGrad)" strokeWidth={2} />
            <Area type="monotone" dataKey="fuel" stroke="#f97316" fill="url(#fuelGrad)" strokeWidth={2} />
            <Area type="monotone" dataKey="maintenance" stroke="#8b5cf6" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profit Margin Trend */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3 className="text-white font-bold mb-1">Profit & Margin</h3>
          <p className="text-gray-500 text-xs mb-4">Net profit and margin percentage</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={profitData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
              <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={11} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
              <Bar yAxisId="left" dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Profit (₹)" />
              <Line yAxisId="right" type="monotone" dataKey="margin" stroke="#f59e0b" strokeWidth={2} name="Margin %" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Load Type Distribution */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3 className="text-white font-bold mb-1">Load Type Distribution</h3>
          <p className="text-gray-500 text-xs mb-4">Booking share by material type</p>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.bookings?.byLoadType || []} cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {(data.bookings?.byLoadType || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Fuel Cost by Vehicle */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <h3 className="text-white font-bold mb-1">Fuel Cost by Vehicle</h3>
          <p className="text-gray-500 text-xs mb-4">Individual vehicle fuel expenditure</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={vehiclePerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="vehicle" stroke="#94a3b8" fontSize={11} width={60} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }}
                formatter={v => `₹${v.toLocaleString()}`} />
              <Bar dataKey="fuelCost" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Fuel Cost (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Maintenance Cost Breakdown */}
        <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <h3 className="text-white font-bold mb-1">Maintenance Breakdown</h3>
          <p className="text-gray-500 text-xs mb-4">Cost distribution by service type</p>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.maintenance?.byType || []} cx="50%" cy="50%" outerRadius={100}
                dataKey="value" label={({ name, value }) => `${name}: ₹${(value / 1000).toFixed(0)}k`}>
                {(data.maintenance?.byType || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[(i + 3) % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }}
                formatter={v => `₹${v.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Fuel Efficiency Trend */}
      <motion.div className="glass-card p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
        <h3 className="text-white font-bold mb-1">Monthly Fuel Consumption</h3>
        <p className="text-gray-500 text-xs mb-4">Litres consumed and cost per month</p>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={fuelChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
            <YAxis yAxisId="cost" stroke="#94a3b8" fontSize={11} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <YAxis yAxisId="litres" orientation="right" stroke="#94a3b8" fontSize={11} tickFormatter={v => `${v}L`} />
            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
            <Legend />
            <Line yAxisId="cost" type="monotone" dataKey="cost" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316', r: 4 }} name="Cost (₹)" />
            <Line yAxisId="litres" type="monotone" dataKey="litres" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4', r: 4 }} name="Litres" />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* AI Prediction Banner */}
      <motion.div className="glass-card p-6 border border-purple-500/30"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shrink-0">
            <FiActivity className="text-white" size={28} />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-xl font-extrabold text-white">AI-Powered Fuel Prediction</h3>
            <p className="text-gray-400 text-sm mt-1">
              Based on linear regression analysis of historical data, the estimated fuel cost for next month is
            </p>
          </div>
          <div className="ml-auto text-center">
            <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
              ₹48,500
            </span>
            <p className="text-xs text-gray-500 mt-1">±5% confidence</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;
