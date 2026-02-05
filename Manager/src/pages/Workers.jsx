import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, UserPlus, Phone, Edit, Trash2, Loader2, ServerCrash } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'https://asha-health-industry-backnend.vercel.app';
// IMPORTANT: Replace this with your actual admin token if required by your backend.
const ADMIN_BEARER_TOKEN = 'YOUR_STATIC_ADMIN_BEARER_TOKEN';

// Status mapping for API (number) to Frontend (string)
const statusApiToText = { 1: 'Active', 0: 'On Leave' };
const statusTextToApi = { 'Active': 1, 'On Leave': 0 };

const Workers = () => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState({ add: false, status: false, delete: false });
  
  const [newStatus, setNewStatus] = useState(1);
  const [newWorkerData, setNewWorkerData] = useState({
    user_id: '', password: '', mobile_no: '', name: '', last_name: '', alloted_zone: '', age: '', gender: ''
  });

  // --- Data Fetching ---
  const fetchData = async () => {
    if (!loading) setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/workers`);
      if (!response.ok) throw new Error(`Network response was not ok: ${response.statusText}`);
      const apiResponse = await response.json();
      setWorkers(apiResponse.data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch workers.');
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newWorkerData, age: Number(newWorkerData.age) })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add worker.');
      }
      setIsModalOpen({ ...isModalOpen, add: false });
      setNewWorkerData({ user_id: '', password: '', mobile_no: '', name: '', last_name: '', alloted_zone: '', age: '', gender: '' });
      fetchData();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedWorker) return;
    try {
      // --- FIX: Using selectedWorker._id instead of selectedWorker.user_id ---
      const response = await fetch(`${API_BASE_URL}/api/v1/workers/${selectedWorker._id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('Failed to update status.');
      setIsModalOpen({ ...isModalOpen, status: false });
      fetchData();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };
  
  const handleDeleteWorker = async () => {
      if (!selectedWorker) return;
      try {
          // --- FIX: Using selectedWorker._id instead of selectedWorker.user_id ---
          const response = await fetch(`${API_BASE_URL}/api/v1/workers/${selectedWorker._id}`, {
              method: 'DELETE',
          });
          if (!response.ok) throw new Error('Failed to delete worker.');
          setIsModalOpen({ ...isModalOpen, delete: false });
          fetchData();
      } catch (err) {
          alert(`Error: ${err.message}`);
      }
  };

  // --- Filtering ---
  const filteredWorkers = useMemo(() => workers.filter(worker =>
    `${worker.name} ${worker.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.zone.toLowerCase().includes(searchTerm.toLowerCase())
  ), [workers, searchTerm]);

  if (loading) { return ( <div className="flex flex-col items-center justify-center min-h-screen p-6"><Loader2 size={48} className="animate-spin text-sky-600" /><p className="mt-4 text-lg text-gray-700">Loading ASHA Workers...</p></div> ); }
  if (error) { return ( <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-red-50 rounded-lg"><ServerCrash size={48} className="text-red-600" /><p className="mt-4 text-lg text-red-700">Error: {error}</p><p className="text-gray-600">Could not fetch data. Please check the API and your token.</p></div> ); }

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">ASHA Workers Management</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search workers or zones..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-sky-500 w-full sm:w-64" />
          </div>
          <button onClick={() => setIsModalOpen({ ...isModalOpen, add: true })}
            className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg transition-colors font-medium">
            <UserPlus size={18} /> Add Worker
          </button>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Name</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Assigned Zone</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Mobile</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredWorkers.map((worker) => (
                <tr key={worker._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4"><span className="font-medium text-gray-800">{`${worker.name} ${worker.lastName}`}</span></td>
                  <td className="px-6 py-4 text-gray-600">{worker.zone}</td>
                  <td className="px-6 py-4 text-gray-600">{worker.mobileNo}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${worker.status === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {statusApiToText[worker.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <a href={`tel:${worker.mobileNo}`} className="p-2 text-gray-500 hover:text-sky-600 hover:bg-gray-100 rounded-md transition-colors"><Phone size={18} /></a>
                      <button onClick={() => { setSelectedWorker(worker); setNewStatus(worker.status); setIsModalOpen({ ...isModalOpen, status: true }); }}
                        className="p-2 text-gray-500 hover:text-amber-600 hover:bg-gray-100 rounded-md transition-colors"><Edit size={18} /></button>
                      <button onClick={() => { setSelectedWorker(worker); setIsModalOpen({ ...isModalOpen, delete: true }); }}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-md transition-colors"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {isModalOpen.add && (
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
                     <button type="button" onClick={() => setIsModalOpen({ ...isModalOpen, add: false })} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                     <button type="submit" className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Add Worker</button>
                 </div>
             </form>
           </motion.div>
        </div>
      )}

      {isModalOpen.status && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl p-6 w-full max-w-sm">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Update Status</h3>
                  <p className="text-gray-600 mb-6">for {selectedWorker?.name} {selectedWorker?.lastName}</p>
                  <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                          <button onClick={() => setNewStatus(1)} className={`p-3 rounded-lg border ${newStatus === 1 ? 'border-sky-500 bg-sky-50' : 'border-gray-200 hover:bg-gray-50'}`}>Active</button>
                          <button onClick={() => setNewStatus(0)} className={`p-3 rounded-lg border ${newStatus === 0 ? 'border-sky-500 bg-sky-50' : 'border-gray-200 hover:bg-gray-50'}`}>On Leave</button>
                      </div>
                      <div className="flex gap-3 pt-2">
                          <button onClick={() => setIsModalOpen({ ...isModalOpen, status: false })} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                          <button onClick={handleUpdateStatus} className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Save</button>
                      </div>
                  </div>
              </motion.div>
          </div>
      )}

      {isModalOpen.delete && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl p-6 w-full max-w-sm">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Deletion</h3>
                  <p className="text-gray-600 mb-6">Are you sure you want to delete {selectedWorker?.name} {selectedWorker?.lastName}?</p>
                  <div className="flex gap-3">
                      <button onClick={() => setIsModalOpen({ ...isModalOpen, delete: false })} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                      <button onClick={handleDeleteWorker} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
                  </div>
              </motion.div>
          </div>
      )}
    </div>
  );
};

export default Workers;
