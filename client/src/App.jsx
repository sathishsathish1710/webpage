import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import VehiclesPage from './pages/VehiclesPage';
import DriversPage from './pages/DriversPage';
import BookingsPage from './pages/BookingsPage';
import InvoicesPage from './pages/InvoicesPage';
import MaintenancePage from './pages/MaintenancePage';
import FuelLogsPage from './pages/FuelLogsPage';
import AnalyticsPage from './pages/AnalyticsPage';

import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ui/ProtectedRoute';

function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' },
        success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
      }} />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/invoice-download" element={
          <div className="min-h-screen bg-[#0f172a] p-3 sm:p-4 md:p-8">
            <InvoicesPage />
          </div>
        } />

        {/* Protected Dashboard Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardPage />} />
          <Route path="vehicles" element={<VehiclesPage />} />
          <Route path="drivers" element={<DriversPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="maintenance" element={<MaintenancePage />} />
          <Route path="fuel" element={<FuelLogsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
