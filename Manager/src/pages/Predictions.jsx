import { useMemo, useState } from 'react';
import { predictions } from '../data/mockData';
import { StatusBadge, Button } from '../components/Card';
import toast from 'react-hot-toast';
import { updateZone } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Predictions = () => {
  const [riskFilter, setRiskFilter] = useState('');
  const [search, setSearch] = useState('');
  const [draftStatus, setDraftStatus] = useState({}); // { [villageId]: 'safe'|'moderate'|'high' }

  const handleSetStatus = async (villageId) => {
    const status = draftStatus[villageId] || 'safe';
    try {
      await updateZone(villageId, status);
      toast.success(`Set status to ${status}`);
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const filtered = useMemo(() => {
    return predictions.filter((p) => {
      const matchesRisk = riskFilter ? p.risk === riskFilter : true;
      const matchesText = p.village.toLowerCase().includes(search.toLowerCase());
      return matchesRisk && matchesText;
    });
  }, [riskFilter, search]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Risk Predictions</h2>
          <p className="text-sm text-gray-500">Forecasted cases and current risk levels</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            placeholder="Search village..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white shadow-sm"
          />
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white shadow-sm"
          >
            <option value="">All risks</option>
            <option value="safe">Safe</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">7-day Cases Projection</h3>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filtered.map((p) => ({ name: p.village, cases: p.next7dCases }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="cases" fill="#0284C7" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Village</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Next 7d Cases</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Risk</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Confidence</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-gray-500">Set Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800">{p.village}</td>
                  <td className="px-6 py-4 text-gray-700">{p.next7dCases}</td>
                  <td className="px-6 py-4"><StatusBadge status={p.risk} /></td>
                  <td className="px-6 py-4 text-gray-700">{Math.round(p.confidence * 100)}%</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <select
                        value={draftStatus[p.villageId] || ''}
                        onChange={(e) => setDraftStatus((s) => ({ ...s, [p.villageId]: e.target.value }))}
                        className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white shadow-sm"
                      >
                        <option value="">Choose…</option>
                        <option value="safe">Green • Safe</option>
                        <option value="moderate">Yellow • Moderate</option>
                        <option value="high">Red • High</option>
                      </select>
                      <Button
                        variant="secondary"
                        onClick={() => handleSetStatus(p.villageId)}
                        disabled={!draftStatus[p.villageId]}
                      >
                        Update
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Predictions;


