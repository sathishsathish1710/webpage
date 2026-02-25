import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiPhone } from 'react-icons/fi';
import RVBLogo from '../components/ui/RVBLogo';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'driver' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill required fields');
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-truck-auth flex items-center justify-center px-4 relative">
      {/* Background decorative BharatBenz truck */}
      <div className="fixed top-0 left-0 w-[300px] h-[200px] sm:w-[550px] sm:h-[380px] opacity-[0.06] pointer-events-none select-none overflow-hidden">
        <img src="/images/trucks/bharatbenz-tipper.avif" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-dark-bg/40 to-dark-bg"></div>
      </div>

      <motion.div
        className="w-full max-w-md glass-dark p-4 sm:p-6 md:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 w-fit">
            <RVBLogo size={64} />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Create Account</h1>
          <p className="text-gray-400 text-sm mt-1">Join Sri Vallimurugan Transport</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <FiUser className="absolute left-3 top-3.5 text-gray-500" size={16} />
            <input name="name" value={form.name} onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm"
              placeholder="Full Name *" />
          </div>

          <div className="relative">
            <FiMail className="absolute left-3 top-3.5 text-gray-500" size={16} />
            <input name="email" type="email" value={form.email} onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm"
              placeholder="Email *" />
          </div>

          <div className="relative">
            <FiPhone className="absolute left-3 top-3.5 text-gray-500" size={16} />
            <input name="phone" value={form.phone} onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm"
              placeholder="Phone Number" />
          </div>

          <div className="relative">
            <FiLock className="absolute left-3 top-3.5 text-gray-500" size={16} />
            <input name="password" type="password" value={form.password} onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-accent outline-none text-sm"
              placeholder="Password *" />
          </div>

          <select name="role" value={form.role} onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-accent outline-none text-sm">
            <option value="driver" className="bg-gray-800">Driver</option>
            <option value="manager" className="bg-gray-800">Manager</option>
            <option value="admin" className="bg-gray-800">Admin</option>
          </select>

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl gradient-accent text-white font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline font-medium">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
