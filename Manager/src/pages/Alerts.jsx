import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, UserCheck, Loader2, ServerCrash, Mail } from 'lucide-react';

// API Configuration
const API_BASE_URL = 'https://asha-health-industry-backnend.vercel.app';

// Mock data for previous alerts display
const previousAlerts = [
  { id: 1, message: "Urgent: High fever cases reported in Zone-A. Please investigate immediately and report back.", timestamp: "2025-09-24T10:30:00Z" },
  { id: 2, message: "Reminder: Please complete your weekly reports by end of day today. Your timely submission is crucial.", timestamp: "2025-09-23T15:00:00Z" },
];

const Alerts = () => {
  const [activeWorkers, setActiveWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');

  // --- Data Fetching Effect for Active Workers ---
  useEffect(() => {
    const fetchActiveWorkers = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/workers`);
        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.statusText}`);
        }
        const apiResponse = await response.json();
        
        // --- 🪵 DEBUGGING LOG: Show the raw data from the API ---
        console.log("Raw API Response (Workers):", apiResponse);

        // --- FIX: Filter for active workers (status is 1) and check for a valid email in the '_id' field ---
        const filtered = (apiResponse.data || []).filter(worker => worker.status === 1 && worker._id && worker._id.includes('@'));
        
        // --- 🪵 DEBUGGING LOG: Show the workers that passed the filter ---
        console.log("Filtered Active Workers with an Email:", filtered);

        setActiveWorkers(filtered);
      } catch (err) {
        setError(err.message || 'Failed to fetch worker data.');
      } finally {
        setLoading(false);
      }
    };
    fetchActiveWorkers();
  }, []);

  // --- Mail Handling Function ---
  const handleSendAlert = () => {
    if (!message.trim()) {
      alert("Please enter a message to send.");
      return;
    }
    if (activeWorkers.length === 0) {
        alert("No active workers with email addresses found to send an alert to.");
        return;
    }

    // --- FIX: Create a comma-separated string of email addresses from the '_id' field ---
    const recipients = activeWorkers.map(worker => worker._id).join(',');
    
    // --- 🪵 DEBUGGING LOG: Show the final list of recipients ---
    console.log("Final BCC Recipients List:", recipients);
    
    // Encode the message for use in a URL
    const encodedSubject = encodeURIComponent("Urgent Health Alert");
    const encodedBody = encodeURIComponent(message);

    // Create a mailto link. This will open the user's default email client.
    const mailtoLink = `mailto:?bcc=${recipients}&subject=${encodedSubject}&body=${encodedBody}`;

    // --- 🪵 DEBUGGING LOG: Show the generated mailto link ---
    console.log("Generated mailto link:", mailtoLink);

    // Trigger the mail client
    window.location.href = mailtoLink;

    // Clear the message box after attempting to send
    setMessage('');
  };

  if (loading) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-6">
        <Loader2 size={48} className="animate-spin text-sky-600" />
        <p className="mt-4 text-lg text-gray-700">Loading Active Workers...</p>
      </div>
    );
  }

  if (error) { 
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-6 bg-red-50 rounded-lg">
        <ServerCrash size={48} className="text-red-600" />
        <p className="mt-4 text-lg text-red-700">Error: {error}</p>
        <p className="text-gray-600">Could not fetch ASHA worker data. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold bg-gradient-to-r from-sky-600 to-sky-700 bg-clip-text text-transparent mb-2">
        📢 Broadcast Alert
      </h2>
      <p className="text-gray-600 mb-6">Send an important message to all active ASHA workers.</p>

      {/* Alert Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-md rounded-xl p-6 border border-gray-200 mb-8 shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-sky-50 border border-sky-200 rounded-lg">
              <div className="flex items-center gap-3">
                  <UserCheck size={20} className="text-sky-600" />
                  <span className="font-medium text-gray-700">Recipients</span>
              </div>
              <span className="font-bold text-sky-600 text-lg">{activeWorkers.length} Active Workers</span>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Alert Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 resize-none transition"
              placeholder="Type your alert message here..."
            />
          </div>

          <button
            onClick={handleSendAlert}
           className="w-80 flex items-center justify-center gap-2 bg-[#056194] hover:bg-[#04527d] text-white px-4 py-3 rounded-lg font-semibold transition-colors shadow-sm hover:shadow-md disabled:cursor-not-allowed"
            disabled={!message.trim() || activeWorkers.length === 0}
          >
            <Send size={18} />
            Send Alert to All Active Workers
          </button>
        </div>
      </motion.div>

      {/* Previous Alerts */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Previous Alerts (Sample)</h3>
        <div className="space-y-4">
          {previousAlerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: alert.id * 0.1 }}
              className="bg-white/80 backdrop-blur-md rounded-xl p-5 border border-gray-200 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-gray-800 mb-2">{alert.message}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
                 <div className="p-2 bg-red-100 rounded-full">
                    <Mail size={20} className="text-red-600"/>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Alerts;

