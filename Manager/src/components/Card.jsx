import { motion } from 'framer-motion';

const Card = ({ title, value, icon: Icon, color = 'sky' }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-white/80 backdrop-blur-md rounded-xl p-6 shadow-sm border border-gray-200
                 hover:shadow-md transition-shadow`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm mb-1">{title}</p>
          <h3 className="text-2xl font-semibold text-gray-800">{value}</h3>
        </div>
        {Icon && (
          <div className={`p-3 bg-${color}-100 rounded-lg`}>
            <Icon size={24} className={`text-${color}-600`} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const StatusBadge = ({ status }) => {
  const colors = {
    safe: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    moderate: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    high: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-sm font-medium ${colors[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export const Button = ({ children, variant = 'primary', onClick, className = '' }) => {
  const variants = {
    primary: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm',
    secondary: 'bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 shadow-sm',
    danger: 'bg-sky-900 hover:bg-sky-950 text-white shadow-sm'
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

export default Card;