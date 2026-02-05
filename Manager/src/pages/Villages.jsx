import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, User, Calendar, AlertTriangle, Trash2, Loader2, ServerCrash, Stethoscope } from 'lucide-react';
import { MapContainer, TileLayer, Popup, CircleMarker, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// API Configuration
const API_BASE_URL = 'https://asha-health-industry-backnend.vercel.app';

// Custom pulsing icon for high-risk map markers
const createPulseIcon = () => {
    return L.divIcon({
        className: 'risk-pulse',
        html: '<span class="pulse-dot"></span>',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });
};

const MedicalRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [requestToDelete, setRequestToDelete] = useState(null);

    // --- Data Fetching Effect ---
    const fetchData = async () => {
        // Don't show loader on subsequent refetches, only on initial load
        if (!loading) setLoading(true); 
        setError(null);
        try {
            const [requestsRes, villagersRes, workersRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/v1/help-requests`),
                fetch(`${API_BASE_URL}/api/v1/villagers?limit=200`),
                fetch(`${API_BASE_URL}/api/v1/workers?limit=200`)
            ]);

            if (!requestsRes.ok) throw new Error(`Failed to fetch help requests: ${requestsRes.statusText}`);
            if (!villagersRes.ok) throw new Error(`Failed to fetch villagers: ${villagersRes.statusText}`);
            if (!workersRes.ok) throw new Error(`Failed to fetch workers: ${workersRes.statusText}`);

            const requestsApi = await requestsRes.json();
            const villagersApi = await villagersRes.json();
            const workersApi = await workersRes.json();

            // Create lookup maps for performance
            const zoneCoordsMap = (villagersApi.data || []).reduce((map, villager) => {
                if (!map[villager.zone]) {
                    map[villager.zone] = { lat: villager.latitude, lng: villager.longitude };
                }
                return map;
            }, {});

            const workerNameMap = (workersApi.data || []).reduce((map, worker) => {
                map[worker._id] = `${worker.name} ${worker.lastName}`;
                return map;
            }, {});

            const formattedRequests = (requestsApi.data || []).map(req => ({
                ...req,
                coords: zoneCoordsMap[req.zone],
                workerName: workerNameMap[req.workerId] || 'N/A',
                date: new Date(req.createdAt).toLocaleDateString('en-IN')
            }));

            setRequests(formattedRequests);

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
    const handleDeleteRequest = async () => {
        if (!requestToDelete) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/v1/help-requests/${requestToDelete._id}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to delete request.');
            }
            // Optimistically update UI or refetch
            setRequests(prev => prev.filter(r => r._id !== requestToDelete._id));
        } catch (err) {
            alert(`Error: ${err.message}`);
        } finally {
            setIsModalOpen(false);
            setRequestToDelete(null);
        }
    };

    const openDeleteModal = (request) => {
        setRequestToDelete(request);
        setIsModalOpen(true);
    };

    if (loading) { 
        return (
          <div className="flex flex-col items-center justify-center min-h-screen p-6">
            <Loader2 size={48} className="animate-spin text-sky-600" />
            <p className="mt-4 text-lg text-gray-700">Loading Medical Requests...</p>
          </div>
        );
    }

    if (error) { 
        return (
          <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-red-50 rounded-lg">
            <ServerCrash size={48} className="text-red-600" />
            <p className="mt-4 text-lg text-red-700">Error: {error}</p>
            <p className="text-gray-600">Could not fetch data from the server. Please check the API and try again.</p>
          </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-red-700 bg-clip-text text-transparent mb-6">
                Urgent Medical Requests
            </h2>
            
            {/* Map View */}
            <div className="relative h-[460px] rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white/80 backdrop-blur-md">
                <MapContainer center={[20.9369, 77.7523]} zoom={8} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {requests.map((req) => (
                        req.coords && (
                            <>
                                <CircleMarker key={`circle-${req._id}`} center={[req.coords.lat, req.coords.lng]}
                                    pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.6 }} radius={10}>
                                    <Popup>
                                        <div className="space-y-1">
                                            <div className="font-bold text-base">{req.zone}</div>
                                            <div className="text-sm"><strong>{req.doctorsRequired}</strong> doctors required</div>
                                            <div className="text-sm">By: {req.workerName}</div>
                                            <div className="text-xs pt-1">Date: {req.date}</div>
                                        </div>
                                    </Popup>
                                </CircleMarker>
                                <Marker key={`marker-${req._id}`} position={[req.coords.lat, req.coords.lng]} icon={createPulseIcon()} />
                            </>
                        )
                    ))}
                </MapContainer>
            </div>
            
            {/* Request List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {requests.map((req) => (
                    <motion.div
                        key={req._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 rounded-xl border border-red-200 bg-red-50/50 shadow-sm"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <h3 className="text-lg font-bold text-red-800">{req.zone}</h3>
                            <div className="flex items-center gap-2 text-red-600 bg-red-100 px-2 py-1 rounded-full">
                                <Stethoscope size={16} />
                                <span className="font-semibold text-sm">{req.doctorsRequired} Required</span>
                            </div>
                        </div>
                        
                        <div className="space-y-3 text-sm">
                            
                            <div className="flex items-center gap-2 text-gray-700">
                                <Calendar size={16} className="text-gray-500" />
                                <span>Date: <strong>{req.date}</strong></span>
                            </div>
                        </div>

                        <div className="mt-5 pt-4 border-t border-red-200">
                            <button
                                onClick={() => openDeleteModal(req)}
                                className="w-full-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                            >
                                <Trash2 size={16} />
                                Delete Request
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
            {requests.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                    <CheckCircle size={48} className="mx-auto mb-4 text-green-500" />
                    <h3 className="text-xl font-semibold">All Clear!</h3>
                    <p>There are no active medical help requests at the moment.</p>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isModalOpen && (
                 <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-xl p-6 w-full max-w-sm">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Deletion</h3>
                        <p className="text-gray-600 mb-6">Are you sure you want to delete the help request for <span className="font-bold">{requestToDelete?.zone}</span>?</p>
                        <div className="flex gap-3">
                            <button onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                            <button onClick={handleDeleteRequest} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default MedicalRequests;
