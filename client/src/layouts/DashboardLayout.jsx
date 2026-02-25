import { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiHome, FiTruck, FiUsers, FiCalendar, FiFileText,
  FiTool, FiDroplet, FiBarChart2, FiLogOut, FiMenu, FiX,
  FiSun, FiMoon, FiBell, FiChevronDown
} from 'react-icons/fi';
import RVBLogo from '../components/ui/RVBLogo';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { icon: FiHome, label: 'Dashboard', path: '/dashboard' },
    { icon: FiTruck, label: 'Fleet', path: '/dashboard/vehicles' },
    { icon: FiUsers, label: 'Drivers', path: '/dashboard/drivers' },
    { icon: FiCalendar, label: 'Bookings', path: '/dashboard/bookings' },
    { icon: FiFileText, label: 'Invoices', path: '/dashboard/invoices' },
    { icon: FiTool, label: 'Maintenance', path: '/dashboard/maintenance' },
    { icon: FiDroplet, label: 'Fuel Logs', path: '/dashboard/fuel' },
    { icon: FiBarChart2, label: 'Analytics', path: '/dashboard/analytics' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed top-0 left-0 h-full z-50 w-64 glass-dark flex flex-col transition-transform lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <RVBLogo size={40} />
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">Sri Vallimurugan</h1>
              <p className="text-[10px] text-gray-400">Transport & Suppliers</p>
            </div>
          </div>
          <button className="lg:hidden absolute top-4 right-4 text-gray-400" onClick={() => setIsOpen(false)}>
            <FiX size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/dashboard'}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full gradient-accent flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition"
          >
            <FiLogOut size={16} />
            Logout
          </button>
        </div>
      </motion.aside>
    </>
  );
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { darkMode, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-dark-bg">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 glass-dark border-b border-white/10 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-gray-400"
          >
            <FiMenu size={22} />
          </button>

          <div className="hidden lg:block">
            <h2 className="text-lg font-semibold text-white">Transport Management</h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl glass-card text-gray-400 hover:text-white transition"
            >
              {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
            <button className="p-2 rounded-xl glass-card text-gray-400 hover:text-white transition relative">
              <FiBell size={18} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">3</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="p-3 sm:p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
