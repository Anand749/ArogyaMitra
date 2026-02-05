import { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Home, Map, Users, Bell, Settings, ClipboardList, ActivitySquare, AlertTriangle, Droplets, Heart, ChevronDown, ChevronRight } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard'},
  { icon: Map, label: 'Medical Requests', path: '/villages'  },
  { icon: Users, label: 'ASHA Workers', path: '/workers' },
  { icon: ClipboardList, label: 'Allocated Zones', path: '/zones' },
  { icon: ActivitySquare, label: 'Predictions', path: '/predictions' },
 
  { icon: Bell, label: 'Alerts', path: '/alerts' },
  { icon: Droplets, label: 'Water Problems', path: '/water-problems'},
  { icon: Heart, label: 'Patient Problems', path: '/patient-problems' }
];

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [waterProblemsOpen, setWaterProblemsOpen] = useState(false);
  const [patientProblemsOpen, setPatientProblemsOpen] = useState(false);

  // Mock data for water problems
  const waterProblems = [
    { id: 'WP001', status: 'safe', location: 'Bibwewadi', pH: 6.8, turbidity: 2.3 },
    { id: 'WP002', status: 'moderate', location: 'Kondhawa', pH: 8.2, turbidity: 5.7 },
    { id: 'WP003', status: 'high', location: 'Swargate', pH: 9.1, turbidity: 8.9 }
  ];

  // Mock data for patient problems
  const patientProblems = [
    { id: 'PP001', status: 'safe', location: 'Bibwewadi', age: 35, days: 2 },
    { id: 'PP002', status: 'moderate', location: 'Kondhawa', age: 28, days: 5 },
    { id: 'PP003', status: 'high', location: 'Swargate', age: 45, days: 7 }
  ];

  const getStatusColor = (status) => {
    const colors = {
      safe: 'bg-emerald-100 border-emerald-200 text-emerald-800',
      moderate: 'bg-amber-100 border-amber-200 text-amber-800',
      high: 'bg-rose-100 border-rose-200 text-rose-800'
    };
    return colors[status];
  };

  const getStatusIcon = (status) => {
    const icons = {
      safe: '✅',
      moderate: '⚠️',
      high: '❌'
    };
    return icons[status];
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-sky-600 text-white rounded-lg"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        // UPDATED THIS LINE: Replaced 'slate' with 'sky' for the new blue theme
        className={`fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-sky-800 via-sky-700 to-sky-800 
                   backdrop-blur-md shadow-2xl z-40 border-r border-sky-600/30 transition-all duration-300 lg:translate-x-0`}
      >
        <div className="p-6">
          <h2 className="text-xl font-semibold text-white mb-8 flex items-center gap-2">
            <span className="text-2xl">🏥</span>
            Health Dashboard
          </h2>
          <nav className="space-y-2">
            {navItems.map(({ icon: Icon, label, path, emoji }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group relative overflow-hidden
                  ${isActive 
                    // UPDATED THIS LINE: Replaced 'slate' with 'sky' for active links
                    ? 'bg-gradient-to-r from-sky-600 to-sky-500 text-white shadow-lg shadow-sky-500/25' 
                    // UPDATED THIS LINE: Replaced 'slate' with 'sky' for hover states
                    : 'text-sky-200 hover:bg-sky-700/50 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <motion.div
                      animate={isActive ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2"
                    >
                      <span className="text-lg">{emoji}</span>
                      <Icon size={18} />
                    </motion.div>
                    <span className="font-medium">{label}</span>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="absolute right-2 w-2 h-2 bg-white rounded-full"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

        </div>
      </motion.div>
    </>
  );
};

export default Sidebar;