import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const WeeklyCasesHistogram = () => {
  // Sample data for weekly cases
  const weeklyData = [
    { day: 'Mon', complaints: 8 },
    { day: 'Tue', complaints: 15 },
    { day: 'Wed', complaints: 28 },
    { day: 'Thu', complaints: 12 },
    { day: 'Fri', complaints: 22 },
    { day: 'Sat', complaints: 35 },
    { day: 'Sun', complaints: 18 },
  ];

  // Color function for histogram bars based on value
  const getBarColor = (value) => {
    const maxValue = Math.max(...weeklyData.map(d => d.complaints));
    const intensity = value / maxValue;
    
    if (intensity <= 0.3) {
      return '#0EA5E9'; // Light cool blue
    } else if (intensity <= 0.6) {
      return '#F59E0B'; // Amber
    } else {
      return '#EF4444'; // Intense red
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Cases Overview</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="day" 
              label={{ value: 'Day of the Week', position: 'insideBottom', offset: -5 }}
            />
            <YAxis 
              label={{ value: 'Pending/Unresolved Complaints', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip />
            <Bar dataKey="complaints" radius={[6, 6, 0, 0]}>
              {weeklyData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.complaints)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyCasesHistogram;
