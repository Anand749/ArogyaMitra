import { useState } from 'react';
import { Check } from 'lucide-react';
import { villages } from '../data/mockData';
import { Button } from '../components/Card';
import toast from 'react-hot-toast';
import { updateZone } from '../services/api';

const Status = () => {
  const [selectedVillage, setSelectedVillage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('safe');

  const handleUpdateStatus = async () => {
    if (!selectedVillage) return;
    await updateZone(selectedVillage, selectedStatus);
    toast.success(`Updated ${selectedVillage}'s status to ${selectedStatus}`);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Update Village Status</h2>

      <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 border border-gray-200">
        <div className="space-y-6">
          {/* Village Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Village
            </label>
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none
                       focus:border-sky-500 bg-white"
            >
              <option value="">Select a village...</option>
              {villages.map((village) => (
                <option key={village.id} value={village.name}>
                  {village.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Status
            </label>
            <div className="grid grid-cols-3 gap-4">
              {['safe', 'moderate', 'high'].map((status) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`p-4 rounded-lg border ${
                    selectedStatus === status
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    {selectedStatus === status && (
                      <Check size={18} className="text-sky-500" />
                    )}
                    <span className={selectedStatus === status ? 'text-sky-700' : 'text-gray-700'}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Update Button */}
          <Button
            onClick={handleUpdateStatus}
            disabled={!selectedVillage}
            className="w-full"
          >
            Update Status
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Status;