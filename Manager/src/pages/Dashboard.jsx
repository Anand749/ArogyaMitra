import { Users, Activity, CheckCircle, ListTodo } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Card from '../components/Card';
import { useEffect, useState } from 'react';
import { getStatusBackground, getWaterQualityStatus } from '../utils/statusColors';

// --- API Configuration ---
const API_BASE_URL = 'https://asha-health-industry-backnend.vercel.app';
const PATIENT_COMPLAINTS_ENDPOINT = '/api/v1/patient-requests';
const WATER_COMPLAINTS_ENDPOINT = '/api/v1/dirty-water-complaints';

// --- Helper Function for Chart Colors ---
const getBarColor = (value, maxValue) => {
  if (maxValue === 0) return '#0EA5E9'; // Default color if no cases
  const intensity = value / maxValue;
  
  if (intensity === 0) return '#0EA5E9';      // Blue for zero cases
  if (intensity <= 0.4) return '#F59E0B';  // Amber for low-to-moderate cases
  return '#EF4444';                         // Red for high cases
};

const Dashboard = () => {
  // --- State Management ---
  const [stats, setStats] = useState({
    totalZones: 0,
    unresolved: 0,
    resolved: 0,
    pending: 0,
  });
  const [zoneData, setZoneData] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- Data Fetching and Processing ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [patientResponse, waterResponse] = await Promise.all([
          fetch(`${API_BASE_URL}${PATIENT_COMPLAINTS_ENDPOINT}`),
          fetch(`${API_BASE_URL}${WATER_COMPLAINTS_ENDPOINT}`)
        ]);

        if (!patientResponse.ok || !waterResponse.ok) {
          throw new Error('Network response was not ok. Failed to fetch complaint data.');
        }

        const patientResponseObject = await patientResponse.json();
        const waterResponseObject = await waterResponse.json();
        
        console.log("Patient Complaints Response:", patientResponseObject);
        console.log("Dirty Water Complaints Response:", waterResponseObject);
        
        // --- ⬇️ FIX: Access the '.data' property from the response objects ---
        const patientComplaints = patientResponseObject.data; 
        const waterComplaints = waterResponseObject.data;
        // --- ⬆️ FIX END ---

        const allComplaints = [
            ...(Array.isArray(patientComplaints) ? patientComplaints : []),
            ...(Array.isArray(waterComplaints) ? waterComplaints : [])
        ];
        
        console.log("Combined All Complaints Array:", allComplaints);

        if (allComplaints.length === 0) {
            console.log("[DEBUG] No complaints found. Halting processing.");
            setLoading(false);
            return;
        }

        const complaintsByZone = allComplaints.reduce((acc, complaint) => {
          const zone = complaint.zone;
          if (!acc[zone]) {
            acc[zone] = [];
          }
          acc[zone].push(complaint);
          return acc;
        }, {});
        
        console.log("Data Grouped by Zone:", complaintsByZone);
        
        let totalUnresolved = 0;
        let totalPending = 0;
        let totalResolved = 0;

        const processedZoneData = Object.keys(complaintsByZone).map(zoneName => {
          const complaintsInZone = complaintsByZone[zoneName];
          const zoneSize = complaintsInZone.length;

          const totalPh = complaintsInZone.reduce((sum, c) => sum + (c.ph || 0), 0);
          const totalTurbidity = complaintsInZone.reduce((sum, c) => sum + (c.turbidity || 0), 0);
          
          const unresolvedCount = complaintsInZone.filter(c => c.status === 1).length;
          totalUnresolved += unresolvedCount;
          totalPending += complaintsInZone.filter(c => c.status === 2).length;
          totalResolved += complaintsInZone.filter(c => c.status === 3).length;

          return {
            id: zoneName,
            zone: zoneName,
            pH: parseFloat((totalPh / zoneSize).toFixed(2)),
            turbidity: parseFloat((totalTurbidity / zoneSize).toFixed(2)),
            unresolvedCases: unresolvedCount,
          };
        });
        
        const finalStats = {
            totalZones: Object.keys(complaintsByZone).length,
            unresolved: totalUnresolved,
            pending: totalPending,
            resolved: totalResolved,
        };

        const finalChartData = processedZoneData.map(zone => ({
            name: zone.zone,
            cases: zone.unresolvedCases,
        }));
        
        console.log("--- [DEBUG] Final Processed Data for UI ---");
        console.log("Stats for Cards:", finalStats);
        console.log("Data for Table (Aggregated by Zone):", processedZoneData);
        console.log("Data for Bar Chart:", finalChartData);
        
        setStats(finalStats);
        setZoneData(processedZoneData);
        setChartData(finalChartData);

      } catch (err) {
        setError(err.message || "An unexpected error occurred.");
        console.error("Dashboard data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const cards = [
    { title: 'Total Zones', value: stats.totalZones, icon: Users, color: 'sky' },
    { title: 'Unresolved Complaints', value: stats.unresolved, icon: Activity, color: 'red' },
    { title: 'Pending Complaints', value: stats.pending, icon: ListTodo, color: 'amber' },
    { title: 'Resolved Complaints', value: stats.resolved, icon: CheckCircle, color: 'green' },
  ];
  
  const maxChartValue = Math.max(...chartData.map(d => d.cases), 0);

  if (loading) {
    return <div className="p-10 text-center text-lg font-medium">Loading Dashboard...</div>;
  }
  
  if (error) {
    return <div className="p-10 text-center text-red-600 bg-red-50 rounded-lg">Error: {error}</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <Card key={index} {...card} />
        ))}
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Unresolved Complaints by Zone</h3>
        <div className="h-[300px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  label={{ value: 'Zone', position: 'insideBottom', offset: -10 }}
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  allowDecimals={false}
                  label={{ value: 'Unresolved Complaints', angle: -90, position: 'insideLeft', offset: 0, style: { textAnchor: 'middle' } }}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip cursor={{fill: 'rgba(239, 246, 255, 0.7)'}} />
                <Bar dataKey="cases" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getBarColor(entry.cases, maxChartValue)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">No complaint data to display.</div>
          )}
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Aggregated Water Quality by Zone</h3>
        <div className="overflow-x-auto">
          {zoneData.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Zone</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Average pH</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Average Turbidity</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {zoneData.map((entry) => {
                  const status = getWaterQualityStatus(entry.pH, entry.turbidity);
                  const statusColors = getStatusBackground(status);
                  return (
                    <tr 
                      key={entry.id} 
                      className={`${statusColors.background} ${statusColors.border} border-l-4 hover:shadow-sm transition-all duration-200`}
                    >
                      <td className="py-3 px-4 font-medium text-gray-800">{entry.zone}</td>
                      <td className="py-3 px-4 text-gray-700">{entry.pH.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-700">{entry.turbidity.toFixed(2)} NTU</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors.badge}`}>
                          {status === 'high' ? 'High Risk' : 
                           status === 'moderate' ? 'Moderate Risk' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
             <div className="text-center py-8 text-gray-500">No zone data available.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;