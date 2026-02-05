import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, User, Search, Filter, Plus, Edit3, Loader2, ServerCrash } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'https://asha-health-industry-backnend.vercel.app';

const AllocatedZones = () => {
  const [workers, setWorkers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilterZone, setSelectedFilterZone] = useState('');
  
  const [isAddWorkerModalOpen, setIsAddWorkerModalOpen] = useState(false);
  const [isChangeZoneModalOpen, setIsChangeZoneModalOpen] = useState(false);
  
  const [selectedWorkerForZoneChange, setSelectedWorkerForZoneChange] = useState(null);
  const [newZoneForWorker, setNewZoneForWorker] = useState('');
  const [newWorkerData, setNewWorkerData] = useState({
    user_id: '', password: '', mobile_no: '', name: '', last_name: '', alloted_zone: '', age: '', gender: ''
  });

  // --- Data Fetching Effect ---
  const fetchData = async () => {
    if (!loading) setLoading(true); 
    setError(null);
    try {
      const [workersRes, patientRes, waterRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/v1/workers`),
        fetch(`${API_BASE_URL}/api/v1/patient-requests`),
        fetch(`${API_BASE_URL}/api/v1/dirty-water-complaints`)
      ]);

      if (!workersRes.ok) throw new Error(`Failed to fetch workers: Server responded with ${workersRes.status}`);
      if (!patientRes.ok) throw new Error(`Failed to fetch patient complaints: ${patientRes.statusText}`);
      if (!waterRes.ok) throw new Error(`Failed to fetch water complaints: ${waterRes.statusText}`);

      const workersApi = await workersRes.json();
      const patientApi = await patientRes.json();
      const waterApi = await waterRes.json();
      
      // --- FIX: Filter out workers with status 0 (On Leave) ---
      const activeWorkers = (workersApi.data || []).filter(worker => worker.status !== 0);
      setWorkers(activeWorkers);

      const allComplaints = [...(patientApi.data || []), ...(waterApi.data || [])];
      setComplaints(allComplaints);

    } catch (err) {
      setError(err.message || 'Failed to fetch data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- API Interaction Functions ---
  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...newWorkerData, age: Number(newWorkerData.age) })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add worker.');
      }
      setIsAddWorkerModalOpen(false);
      setNewWorkerData({ user_id: '', password: '', mobile_no: '', name: '', last_name: '', alloted_zone: '', age: '', gender: '' });
      fetchData(); // Refresh data after adding
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleSaveZoneChange = async () => {
    if (!newZoneForWorker || !selectedWorkerForZoneChange) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workers/${selectedWorkerForZoneChange.workerId}/zone`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ zone: newZoneForWorker })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update zone.');
      }
      setIsChangeZoneModalOpen(false);
      fetchData(); // Refresh data after updating
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const openChangeZoneModal = (worker) => {
    setSelectedWorkerForZoneChange(worker);
    setNewZoneForWorker(worker.zone);
    setIsChangeZoneModalOpen(true);
  };

  // --- Data Aggregation and Filtering ---
  const allocatedZones = useMemo(() => {
    if (!workers || !Array.isArray(workers)) return [];
    
    const complaintsByZone = complaints.reduce((acc, c) => {
      const zone = c.zone;
      if (!acc[zone]) {
        acc[zone] = { unresolved: 0, pending: 0, solved: 0, total: 0 };
      }
      if (c.status === 1) acc[zone].unresolved++;
      if (c.status === 2) acc[zone].pending++;
      if (c.status === 3) acc[zone].solved++;
      acc[zone].total++;
      return acc;
    }, {});

    return workers.map(worker => {
      const zoneStats = complaintsByZone[worker.zone] || { unresolved: 0, pending: 0, solved: 0, total: 0 };
      return {
        id: worker._id,
        zone: worker.zone,
        workerName: `${worker.name} ${worker.lastName}`,
        workerId: worker.user_id,
        ...zoneStats,
      };
    });
  }, [workers, complaints]);

  const filteredZones = useMemo(() => {
    return allocatedZones.filter(zone =>
      (zone.zone.toLowerCase().includes(searchTerm.toLowerCase()) ||
       zone.workerName.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (selectedFilterZone === '' || zone.zone === selectedFilterZone)
    );
  }, [allocatedZones, searchTerm, selectedFilterZone]);

  const allZoneNames = useMemo(() => {
    return [...new Set(workers.map(w => w.zone))].sort()
  }, [workers]);

  if (loading) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <Loader2 size={48} className="animate-spin text-sky-600" />
        <p className="mt-4 text-lg text-gray-700">Loading Zone Data...</p>
      </div>
    );
  }

  if (error) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-red-50 rounded-lg">
        <ServerCrash size={48} className="text-red-600" />
        <p className="mt-4 text-lg text-red-700">Error: {error}</p>
        <p className="text-gray-600">Could not fetch data from the server. Please check the API endpoints and try again.</p>
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-sky-700 bg-clip-text text-transparent mb-2">
            🗺️ Allocated Zones
          </h2>
          <p className="text-gray-600">Monitor active health worker assignments and complaint status</p>
        </div>
        <button onClick={() => setIsAddWorkerModalOpen(true)} className="flex-shrink-0 flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm hover:shadow-md">
          <Plus size={18} /> Add ASHA Worker
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by zone or worker name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:border-sky-500" />
        </div>
        <div className="relative">
          <Filter size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select value={selectedFilterZone} onChange={(e) => setSelectedFilterZone(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-sky-500 bg-white min-w-[180px]">
            <option value="">All Zones</option>
            {allZoneNames.map(zone => <option key={zone} value={zone}>{zone}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredZones.map((zone) => (
          <motion.div key={zone.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-sky-100 rounded-lg"><MapPin size={20} className="text-sky-600" /></div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">{zone.zone}</h3>
                    <p className="text-sm text-gray-500">Zone</p>
                  </div>
                </div>
              </div>
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <User size={16} className="text-sky-600" />
                  <span className="text-sm font-medium text-gray-700">Assigned Worker</span>
                </div>
                <p className="text-sm font-semibold text-gray-800">{zone.workerName}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="p-2 bg-red-50 rounded-lg"><div className="text-lg font-bold text-red-600">{zone.unresolved}</div><div className="text-xs text-gray-600">Unresolved</div></div>
                <div className="p-2 bg-amber-50 rounded-lg"><div className="text-lg font-bold text-amber-600">{zone.pending}</div><div className="text-xs text-gray-600">Pending</div></div>
                <div className="p-2 bg-green-50 rounded-lg"><div className="text-lg font-bold text-green-600">{zone.solved}</div><div className="text-xs text-gray-600">Solved</div></div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
                <motion.div initial={{ width: 0 }} animate={{ width: `${zone.total > 0 ? (zone.solved / zone.total) * 100 : 0}%` }}
                  className="bg-green-600 h-2.5 rounded-full" />
              </div>
            </div>
            <button onClick={() => openChangeZoneModal(zone)}
              className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-sky-100 text-sky-700 px-4 py-2 rounded-lg transition-colors text-sm font-semibold">
              <Edit3 size={16} /> Change Zone
            </button>
          </motion.div>
        ))}
      </div>

      {/* "Add Worker" Modal */}
      {isAddWorkerModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl p-6 w-full max-w-lg">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Add New ASHA Worker</h3>
                  <form onSubmit={handleAddWorker} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <input type="text" placeholder="First Name" value={newWorkerData.name} onChange={(e) => setNewWorkerData({...newWorkerData, name: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                          <input type="text" placeholder="Last Name" value={newWorkerData.last_name} onChange={(e) => setNewWorkerData({...newWorkerData, last_name: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                          <input type="text" placeholder="User ID" value={newWorkerData.user_id} onChange={(e) => setNewWorkerData({...newWorkerData, user_id: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                          <input type="password" placeholder="Password" value={newWorkerData.password} onChange={(e) => setNewWorkerData({...newWorkerData, password: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                          <input type="tel" placeholder="Mobile Number" value={newWorkerData.mobile_no} onChange={(e) => setNewWorkerData({...newWorkerData, mobile_no: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                          <input type="number" placeholder="Age" value={newWorkerData.age} onChange={(e) => setNewWorkerData({...newWorkerData, age: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <input type="text" placeholder="Allotted Zone" value={newWorkerData.alloted_zone} onChange={(e) => setNewWorkerData({...newWorkerData, alloted_zone: e.target.value})} required className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                         <select value={newWorkerData.gender} onChange={(e) => setNewWorkerData({...newWorkerData, gender: e.target.value})} required className="w-full px-3 py-2 rounded-lg border bg-white focus:outline-none focus:border-sky-500">
                             <option value="">Select Gender</option>
                             <option value="Male">Male</option>
                             <option value="Female">Female</option>
                             <option value="Other">Other</option>
                         </select>
                      </div>
                      <div className="flex gap-3 pt-4">
                          <button type="button" onClick={() => setIsAddWorkerModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                          <button type="submit" className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Add Worker</button>
                      </div>
                  </form>
              </motion.div>
          </div>
      )}

      {/* "Change Zone" Modal */}
      {isChangeZoneModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl p-6 w-full max-w-sm">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Change Zone</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Worker</label>
                        <p className="font-semibold">{selectedWorkerForZoneChange?.workerName}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">New Zone</label>
                        <input type="text" value={newZoneForWorker} onChange={(e) => setNewZoneForWorker(e.target.value)}
                         className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:border-sky-500" />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button onClick={() => setIsChangeZoneModalOpen(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                        <button onClick={handleSaveZoneChange} className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Save Changes</button>
                    </div>
                </div>
            </motion.div>
        </div>
      )}
    </div>
  );
};

export default AllocatedZones;

