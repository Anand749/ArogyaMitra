import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, MapPin, Search, Filter, ChevronLeft, ChevronRight, Stethoscope, Flag, Loader2, ServerCrash, CheckCircle, AlertTriangle, Droplets, Gauge } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'https://asha-health-industry-backnend.vercel.app';

// Status Mapping for Unresolved, Pending, Solved
const statusMap = {
  1: { name: 'unresolved', label: 'Unresolved' },
  2: { name: 'pending', label: 'Pending' },
  3: { name: 'solved', label: 'Solved' },
};

const apiStatusMap = {
  'unresolved': 1,
  'pending': 2,
  'solved': 3,
};

const PatientProblems = () => {
  // --- State Management ---
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedTaluka, setSelectedTaluka] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  const [isDoctorRequestModalOpen, setIsDoctorRequestModalOpen] = useState(false);
  const [selectedZoneForDoctor, setSelectedZoneForDoctor] = useState(null);
  const [doctorRequestedZones, setDoctorRequestedZones] = useState(new Set());
  const [doctorsRequired, setDoctorsRequired] = useState(1);

  // --- Data Fetching ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [complaintsRes, villagersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/v1/patient-requests?limit=100`),
          fetch(`${API_BASE_URL}/api/v1/villagers?limit=100`)
        ]);

        if (!complaintsRes.ok || !villagersRes.ok) throw new Error('Network response failed.');

        const complaintsApiResponse = await complaintsRes.json();
        const villagersApiResponse = await villagersRes.json();
        
        const villagersData = villagersApiResponse.data || [];
        const nameMap = villagersData.reduce((map, villager) => {
          map[villager._id] = `${villager.name} ${villager.lastName}`;
          return map;
        }, {});
        
        const formattedProblems = (complaintsApiResponse.data || []).map(p => ({
          complain_id: p._id,
          user_id: p.userId,
          userName: nameMap[p.userId] || `ID: ${p.userId.slice(-6)}`,
          state: p.state,
          district: p.district,
          taluka: p.zone,
          symptoms: Array.isArray(p.symptoms) ? p.symptoms.join(', ') : 'No symptoms listed',
          age: p.age,
          complaints_status: statusMap[p.status]?.name || 'pending',
          total_days_illness: p.days,
          reported_date: new Date(p.createdAt).toLocaleDateString('en-IN'),
          description: p.complaint,
          ph: p.ph,
          turbidity: p.turbidity,
        }));
        setProblems(formattedProblems);
      } catch (err) {
        setError(err.message || 'Failed to fetch data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  
  // --- API Interaction Functions ---
  const handleUpdateStatus = async (complaintId, newStatusName) => {
    const newApiStatus = apiStatusMap[newStatusName];
    if (newApiStatus === undefined) return;

    const originalProblems = [...problems];
    setProblems(prev => prev.map(p => p.complain_id === complaintId ? { ...p, complaints_status: newStatusName } : p));
    if (selectedProblem?.complain_id === complaintId) {
        setSelectedProblem(prev => ({ ...prev, complaints_status: newStatusName }));
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/complaints/${complaintId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newApiStatus })
        });
        if (!response.ok) throw new Error('Failed to update status on the server.');
    } catch (err) {
        setProblems(originalProblems);
        alert("Could not update status. Please try again.");
    }
  };

  const handleConfirmDoctorRequest = async () => {
    if (!selectedZoneForDoctor || doctorsRequired < 1) {
        alert("Please enter a valid number of doctors required.");
        return;
    }
    
    const zoneToRequest = selectedZoneForDoctor;

    try {
        const response = await fetch(`${API_BASE_URL}/api/v1/help-requests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                zone: zoneToRequest,
                doctorsRequired: Number(doctorsRequired) 
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to send help request.');
        }
        
        setDoctorRequestedZones(prev => new Set(prev).add(zoneToRequest));
    } catch (err) {
        alert(`Could not request doctors for ${zoneToRequest}. Error: ${err.message}`);
    } finally {
        setIsDoctorRequestModalOpen(false);
        setSelectedZoneForDoctor(null);
        setDoctorsRequired(1);
    }
  };
  
  const openDoctorRequestModal = (zone) => {
    setSelectedZoneForDoctor(zone);
    setIsDoctorRequestModalOpen(true);
  };
  
  // --- Styling and Helper Functions ---
  const getStatusColor = (status) => ({
    solved: 'border-green-300', pending: 'border-amber-300', unresolved: 'border-red-300'
  }[status] || 'border-gray-300');

  const getStatusBadge = (status) => ({
    solved: 'bg-green-100 text-green-800', pending: 'bg-amber-100 text-amber-800', unresolved: 'bg-red-100 text-red-800'
  }[status] || 'bg-gray-100 text-gray-800');
  
  // --- Memoized Filtering and Pagination ---
  const filteredProblems = useMemo(() => {
    return problems.filter(p => 
        (filter === 'all' || p.complaints_status === filter) &&
        (selectedDistrict === '' || p.district === selectedDistrict) &&
        (selectedTaluka === '' || p.taluka === selectedTaluka) &&
        (searchTerm === '' || 
         (p.complain_id?.toLowerCase().includes(searchTerm.toLowerCase())) ||
         (p.symptoms?.toLowerCase().includes(searchTerm.toLowerCase())) ||
         (p.userName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
         (p.user_id?.toLowerCase().includes(searchTerm.toLowerCase())))
    );
  }, [problems, filter, searchTerm, selectedDistrict, selectedTaluka]);

  const districts = useMemo(() => [...new Set(problems.map(p => p.district))], [problems]);
  const talukas = useMemo(() => [...new Set(problems.map(p => p.taluka))], [problems]);

  const totalPages = Math.ceil(filteredProblems.length / itemsPerPage);
  const paginatedProblems = useMemo(() => {
      const startIndex = (currentPage - 1) * itemsPerPage;
      return filteredProblems.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProblems, currentPage]);

  useEffect(() => { setCurrentPage(1) }, [filter, searchTerm, selectedDistrict, selectedTaluka]);

  if (loading) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <Loader2 size={48} className="animate-spin text-sky-600" />
        <p className="mt-4 text-lg text-gray-700">Loading Patient Complaints...</p>
      </div>
    );
  }

  if (error) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-red-50 rounded-lg">
        <ServerCrash size={48} className="text-red-600" />
        <p className="mt-4 text-lg text-red-700">Error: {error}</p>
        <p className="text-gray-600">Could not fetch data from the server. Please try again later.</p>
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-sky-700 bg-clip-text text-transparent mb-2">
          🏥 Patient Related Problems
        </h2>
        <p className="text-gray-600">Monitor and manage all reported patient complaints.</p>
      </div>

      <div className="space-y-4 p-4 bg-white/80 backdrop-blur-md rounded-xl shadow-sm border border-gray-200">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search by ID, user name, or symptoms..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"/>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-gray-600">Status:</span>
            {['all', 'solved', 'pending', 'unresolved'].map(statusVal => (
              <button key={statusVal} onClick={() => setFilter(statusVal)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${filter === statusVal ? 'bg-sky-600 text-white shadow' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                {statusVal.charAt(0).toUpperCase() + statusVal.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 flex-wrap">
              <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="pr-8 py-1.5 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-sky-500">
                  <option value="">All Districts</option>
                  {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={selectedTaluka} onChange={(e) => setSelectedTaluka(e.target.value)} className="pr-8 py-1.5 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-sky-500">
                  <option value="">All Zones</option>
                  {talukas.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {paginatedProblems.map((problem) => (
          <motion.div key={problem.complain_id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
            className={`flex flex-col justify-between p-4 rounded-xl border-2 bg-white cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${getStatusColor(problem.complaints_status)}`}
            onClick={() => setSelectedProblem(problem)}
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                  <div className='w-2/3'>
                    <h3 className="font-bold text-gray-800 truncate">Patient: {problem.userName}</h3>
                    <p className="text-sm text-gray-500">Age: {problem.age}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusBadge(problem.complaints_status)}`}>
                    {statusMap[apiStatusMap[problem.complaints_status]]?.label}
                  </span>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg mb-3">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Symptoms:</p>
                  <p className="text-sm text-gray-800 line-clamp-2">{problem.symptoms}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                  <MapPin size={14} />
                  <span>{problem.taluka}, {problem.district}</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t">
               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                   <Stethoscope size={16} className="text-sky-600" />
                   <span className="text-sm font-medium text-gray-700">Zone: {problem.taluka}</span>
                 </div>
                 {doctorRequestedZones.has(problem.taluka) ? (
                   <div className="flex items-center gap-1 text-green-600">
                     <CheckCircle size={14} />
                     <span className="text-xs font-medium">Requested</span>
                   </div>
                 ) : (
                   <button onClick={(e) => { e.stopPropagation(); openDoctorRequestModal(problem.taluka); }}
                     className="flex items-center gap-1 text-sky-600 hover:text-sky-700 text-xs font-medium transition-colors">
                     <Flag size={14} /> Request Doctors
                   </button>
                 )}
               </div>
             </div>
          </motion.div>
        ))}
      </div>
      
      {problems.length > 0 && paginatedProblems.length === 0 && (
        <div className="text-center py-16 col-span-full">
            <p className="text-gray-500 font-semibold">No complaints match the current filters.</p>
            <p className="text-sm text-gray-400">Try adjusting your search or filter criteria.</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1} className="px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-gray-700">Page {currentPage} of {totalPages}</span>
          <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} className="px-3 py-2 rounded-lg bg-white border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50">
            <ChevronRight size={16} />
          </button>
        </div>
      )}
      
      {selectedProblem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-800">Patient Complaint Details</h3>
                <p className="text-sm text-gray-500">ID: {selectedProblem.complain_id}</p>
              </div>
              <button onClick={() => setSelectedProblem(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">✕</button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="p-4 bg-sky-50 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><User size={18}/>Patient Info</h4>
                  <p className="font-bold text-sky-700 text-xl">{selectedProblem.userName}</p>
                  <p className="text-sm text-gray-600">Age: {selectedProblem.age} years</p>
                  <p className="text-xs text-gray-500 mt-1">User ID: {selectedProblem.user_id}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><MapPin size={18}/>Location & Date</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p><strong>Zone:</strong> {selectedProblem.taluka}</p>
                    <p><strong>District:</strong> {selectedProblem.district}</p>
                    <p><strong>State:</strong> {selectedProblem.state}</p>
                    <p><strong>Reported:</strong> {selectedProblem.reported_date}</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><AlertTriangle size={18}/>Symptoms & Illness</h4>
                  <p className="text-sm text-gray-700 font-medium mb-2">{selectedProblem.symptoms}</p>
                  <p className="text-sm text-gray-700"><strong>Duration:</strong> {selectedProblem.total_days_illness} days</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><Droplets size={18}/>Associated Water Quality</h4>
                  <div className="flex justify-around text-sm">
                    <p><strong>pH Level:</strong> {selectedProblem.ph}</p>
                    <p><strong>Turbidity:</strong> {selectedProblem.turbidity} NTU</p>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-800 mb-2">Complaint / Medical Notes</h4>
                  <p className="text-gray-600 text-sm">{selectedProblem.description}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 border-t">
                <h4 className="font-semibold text-gray-800 mb-3 text-center">Update Complaint Status</h4>
                <div className="flex flex-col sm:flex-row gap-3">
                    <button onClick={() => handleUpdateStatus(selectedProblem.complain_id, 'solved')} disabled={selectedProblem.complaints_status === 'solved'}
                        className="flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 bg-green-600 hover:bg-green-700">
                        Mark as Solved
                    </button>
                    <button onClick={() => handleUpdateStatus(selectedProblem.complain_id, 'pending')} disabled={selectedProblem.complaints_status === 'pending'}
                        className="flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 bg-amber-500 hover:bg-amber-600">
                        Mark as Pending
                    </button>
                    <button onClick={() => handleUpdateStatus(selectedProblem.complain_id, 'unresolved')} disabled={selectedProblem.complaints_status === 'unresolved'}
                        className="flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 bg-red-600 hover:bg-red-700">
                        Mark as Unresolved
                    </button>
                </div>
            </div>
          </motion.div>
        </div>
      )}
      
      {isDoctorRequestModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-md">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Request Medical Personnel</h3>
                <div className="space-y-4">
                    <div className="p-4 bg-sky-50 rounded-lg border border-sky-200">
                        <p className="text-sm text-gray-600">This action will send a high-priority alert for <span className="font-bold">{selectedZoneForDoctor}</span>.</p>
                    </div>
                    <div>
                        <label htmlFor="doctorsCount" className="block text-sm font-medium text-gray-700 mb-1">Number of Doctors Required</label>
                        <input 
                            type="number"
                            id="doctorsCount"
                            value={doctorsRequired}
                            onChange={(e) => setDoctorsRequired(e.target.value)}
                            min="1"
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-sky-500"
                        />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button onClick={() => setIsDoctorRequestModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Cancel</button>
                        <button onClick={handleConfirmDoctorRequest} className="flex-1 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700">Confirm Request</button>
                    </div>
                </div>
            </motion.div>
        </div>
      )}
    </div>
  );
};

export default PatientProblems;

