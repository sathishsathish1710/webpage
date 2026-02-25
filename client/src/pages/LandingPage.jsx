import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiTruck, FiMapPin, FiPhone, FiMail, FiStar,
  FiShield, FiClock, FiChevronRight, FiMenu, FiX, FiDownload
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import RVBLogo from '../components/ui/RVBLogo';

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.15 } }
};

const LandingPage = () => {
  const [mobileMenu, setMobileMenu] = useState(false);
  const fleetCount = 7;

  const services = [
    { icon: '🏗️', title: 'M-Sand Transport', desc: 'Premium manufactured sand delivery for construction projects' },
    { icon: '⛏️', title: 'P-Sand Delivery', desc: 'Plastering sand transported safely to your site' },
    { icon: '🪨', title: 'Blue Metals', desc: 'Crushed stone aggregates for all construction needs' },
    { icon: '🚛', title: 'Tipper Hire', desc: 'BharatBenz 10-wheel tippers available for hire' },
    { icon: '🏭', title: 'JCB & Hittachi', desc: 'Heavy equipment hire for excavation and loading' },
    { icon: '📦', title: 'Dust & Gravel', desc: 'Quality dust and gravel for road and building work' },
  ];

  const stats = [
    { value: fleetCount, label: 'Vehicles', suffix: '+' },
    { value: 500, label: 'Trips Completed', suffix: '+' },
    { value: 98, label: 'Client Satisfaction', suffix: '%' },
    { value: 10, label: 'Years Experience', suffix: '+' },
  ];

  const truckImages = [
    '/images/trucks/bharatbenz-2826-hero.webp',
    '/images/trucks/bharatbenz-tipper.avif',
  ];

  return (
    <div className="min-h-screen bg-dark-bg text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <RVBLogo size={40} />
              <div>
                <span className="font-bold text-sm">Sri Vallimurugan</span>
                <p className="text-[10px] text-gray-400">Transport & Suppliers</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#services" className="text-sm text-gray-300 hover:text-accent transition">Services</a>
              <a href="#fleet" className="text-sm text-gray-300 hover:text-accent transition">Fleet</a>
              <a href="#contact" className="text-sm text-gray-300 hover:text-accent transition">Contact</a>
              <Link to="/login" className="px-5 py-2 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 transition">
                Login
              </Link>
              <Link to="/invoice-download" className="px-5 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/20 transition flex items-center gap-2">
                <FiDownload size={14} /> Download Bill
              </Link>
            </div>
            <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden text-gray-300">
              {mobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
        {/* Mobile menu */}
        {mobileMenu && (
          <motion.div
            className="md:hidden glass-dark border-t border-white/10 p-4 space-y-3"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <a href="#services" className="block py-2 text-gray-300" onClick={() => setMobileMenu(false)}>Services</a>
            <a href="#fleet" className="block py-2 text-gray-300" onClick={() => setMobileMenu(false)}>Fleet</a>
            <a href="#contact" className="block py-2 text-gray-300" onClick={() => setMobileMenu(false)}>Contact</a>
            <Link to="/login" className="block py-2 text-accent font-semibold">Login</Link>
              <Link to="/invoice-download" className="block py-2 text-white font-semibold flex items-center gap-2">
              <FiDownload size={14} /> Download Bill
            </Link>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center bg-truck-hero pt-16">
        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-accent/30 rounded-full"
              initial={{ x: Math.random() * 1400, y: Math.random() * 800, opacity: 0 }}
              animate={{
                y: [null, Math.random() * -400],
                opacity: [0, 0.8, 0],
              }}
              transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
            />
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div variants={stagger} initial="hidden" animate="visible">
              <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-xs text-accent mb-6">
                <FiShield size={14} /> GST Registered Company
              </motion.div>
              <motion.h1 variants={fadeIn} className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-4 sm:mb-6">
                <span className="text-white">Sri Vallimurugan</span><br />
                <span className="bg-gradient-to-r from-accent to-accent-light bg-clip-text text-transparent">Transport &</span><br />
                <span className="text-white">Suppliers</span>
              </motion.h1>
              <motion.p variants={fadeIn} className="text-gray-400 text-base sm:text-lg mb-6 sm:mb-8 max-w-lg">
                Premium construction material transport services with a fleet of {fleetCount} BharatBenz 10-wheel tippers.
                Reliable, efficient, and on-time delivery across Vellore district.
              </motion.p>
              <motion.div variants={fadeIn} className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                <Link to="/login" className="px-8 py-3 rounded-xl gradient-accent text-white font-semibold hover:opacity-90 transition flex items-center gap-2 animate-pulse-glow">
                  Get Started <FiChevronRight />
                </Link>
                <a href="#contact" className="px-8 py-3 rounded-xl glass text-white font-semibold hover:bg-white/10 transition">
                  Contact Us
                </a>
              </motion.div>
            </motion.div>

            {/* Fleet visual — BharatBenz Tipper */}
            <motion.div
              className="relative hidden lg:flex justify-center truck-spotlight"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="relative w-[520px] h-[440px]">
                {/* Ambient glow */}
                <div className="absolute -inset-6 rounded-3xl bg-accent/8 blur-3xl animate-pulse"></div>
                
                {/* Main BharatBenz truck image */}
                <div className="relative w-full h-[340px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl shadow-accent/20">
                  <img
                    src="/images/trucks/bharatbenz-2826-hero.webp"
                    alt="BharatBenz 2826 Tipper — Sri Vallimurugan Fleet"
                    className="w-full h-full object-cover animate-kenburns"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-bg/90 via-dark-bg/20 to-transparent"></div>
                  {/* Orange accent line */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="glass p-4 flex items-center justify-between">
                      <div>
                        <p className="text-white font-bold">BharatBenz 2826R</p>
                        <p className="text-gray-400 text-xs">10-Wheel Tipper • 16 Ton Capacity</p>
                      </div>
                      <div className="text-right">
                        <span className="text-4xl font-black text-accent">{fleetCount}</span>
                        <p className="text-gray-400 text-[10px]">Active Fleet</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Second truck - small preview */}
                <motion.div
                  className="absolute -bottom-5 -right-4 w-36 h-24 rounded-xl overflow-hidden border-2 border-accent/30 shadow-xl"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <img src="/images/trucks/bharatbenz-tipper.avif" alt="BharatBenz 2832" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-bg/70 to-transparent"></div>
                  <p className="absolute bottom-1 left-2 text-[9px] text-white font-bold">2832R</p>
                </motion.div>

                {/* Floating mini cards */}
                <motion.div
                  className="absolute -bottom-3 -left-6 glass p-3 rounded-xl border border-accent/20 shadow-lg"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <FiTruck className="text-green-400" size={14} />
                    </div>
                    <div>
                      <p className="text-white text-xs font-bold">GPS Tracked</p>
                      <p className="text-green-400 text-[10px]">All vehicles live</p>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  className="absolute top-2 -right-4 glass p-3 rounded-xl border border-accent/20 shadow-lg"
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                      <FiStar className="text-accent" size={14} />
                    </div>
                    <div>
                      <p className="text-white text-xs font-bold">98% On-Time</p>
                      <p className="text-accent text-[10px]">Delivery rate</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-12 sm:mt-20"
            initial="hidden" animate="visible" variants={stagger}
          >
            {stats.map((stat, i) => (
              <motion.div key={i} variants={fadeIn} className="glass-card p-4 sm:p-6 text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-accent">{stat.value}{stat.suffix}</div>
                <div className="text-gray-400 text-xs sm:text-sm mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-16 sm:py-24 bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
            <span className="text-accent text-sm font-semibold uppercase tracking-widest">What We Offer</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Our Services</h2>
            <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
              M-Sand, P-Sand, Dust & Blue Metals — Hirer of Tipper & JCB, Hittachi
            </p>
          </motion.div>

          <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          >
            {services.map((service, i) => (
              <motion.div key={i} variants={fadeIn} className="glass-card p-5 sm:p-8">
                <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">{service.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{service.title}</h3>
                <p className="text-gray-400 text-sm">{service.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Fleet Section */}
      <section id="fleet" className="py-16 sm:py-24 bg-truck-fleet">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
            <span className="text-accent text-sm font-semibold uppercase tracking-widest">Our Fleet</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">BharatBenz 10-Wheel Tippers</h2>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">Our modern fleet of heavy-duty BharatBenz tippers ensures reliable transport for all construction materials</p>
          </motion.div>

          {/* Image Gallery Grid */}
          <motion.div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            {truckImages.map((img, i) => (
              <motion.div key={i} variants={fadeIn} className="truck-card-img rounded-2xl border border-white/10 h-52 sm:h-72 group cursor-pointer">
                <img src={img} alt={`BharatBenz Tipper ${i === 0 ? '2826R' : '2832R'}`} className="w-full h-full object-cover rounded-2xl" loading="lazy" />
                <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-bold text-lg">BharatBenz {i === 0 ? '2826R' : '2832R'}</p>
                      <p className="text-gray-400 text-xs">TN 23 BZ {1001 + i} • 10-Wheel • 16T Capacity</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center">
                      <FiTruck className="text-accent" size={16} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Stats row */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
            <motion.div className="glass-card p-5 sm:p-8 text-center" whileHover={{ scale: 1.02 }} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <div className="text-3xl sm:text-5xl font-extrabold text-accent mb-2">{fleetCount}</div>
              <p className="text-gray-300 font-medium">Total Vehicles</p>
              <p className="text-gray-500 text-sm mt-2">Modern BharatBenz fleet</p>
            </motion.div>
            <motion.div className="glass-card p-5 sm:p-8 text-center" whileHover={{ scale: 1.02 }} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <div className="text-3xl sm:text-5xl font-extrabold text-green-400 mb-2">16T</div>
              <p className="text-gray-300 font-medium">Load Capacity</p>
              <p className="text-gray-500 text-sm mt-2">Per vehicle capacity</p>
            </motion.div>
            <motion.div className="glass-card p-5 sm:p-8 text-center" whileHover={{ scale: 1.02 }} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <div className="text-3xl sm:text-5xl font-extrabold text-blue-400 mb-2">10</div>
              <p className="text-gray-300 font-medium">Wheels</p>
              <p className="text-gray-500 text-sm mt-2">Heavy-duty tippers</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 sm:py-24 bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
            <span className="text-accent text-sm font-semibold uppercase tracking-widest">Get In Touch</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">Contact Us</h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            <motion.div className="space-y-6" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeIn} className="glass-card p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center flex-shrink-0">
                  <FiMapPin className="text-white" size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white">Address</h4>
                  <p className="text-gray-400 text-sm mt-1">
                    No. 96, First Floor, Perumal Kuppam Road,<br />
                    Erukkambattu Village, Katpadi Taluk,<br />
                    Vellore Dt. - 632520
                  </p>
                </div>
              </motion.div>

              <motion.div variants={fadeIn} className="glass-card p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center flex-shrink-0">
                  <FiPhone className="text-white" size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white">Phone</h4>
                  <p className="text-gray-400 text-sm mt-1">9787976665 / 8925675575</p>
                </div>
              </motion.div>

              <motion.div variants={fadeIn} className="glass-card p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-light flex items-center justify-center flex-shrink-0">
                  <FiShield className="text-white" size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white">GSTIN</h4>
                  <p className="text-gray-400 text-sm mt-1">33CEGPV8760N1ZN</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Map */}
            <motion.div
              className="glass-card overflow-hidden h-[400px] lg:h-full min-h-[400px]"
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3890.0!2d79.1318!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE4LjAiTiA3OcKwMDcnNTQuNSJF!5e0!3m2!1sen!2sin!4v1"
                width="100%" height="100%" style={{ border: 0, borderRadius: 12 }}
                allowFullScreen loading="lazy"
                title="Location"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10 bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <RVBLogo size={28} />
            <span className="text-sm text-gray-400">© 2026 Sri Vallimurugan Transport & Suppliers. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500">GSTIN: 33CEGPV8760N1ZN</span>
          </div>
        </div>
      </footer>

      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/919787976665?text=Hi%2C%20I%20need%20transport%20services"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition hover:scale-110"
      >
        <FaWhatsapp className="text-white text-2xl" />
      </a>
    </div>
  );
};

export default LandingPage;
