import { useMemo, useState } from 'react';
import { issues as baseIssues } from '../data/mockData';
import { Button } from '../components/Card';
import { Check, AlertTriangle } from 'lucide-react';

const statusColor = {
  open: 'bg-red-50 text-red-700 border border-red-200',
  in_progress: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  resolved: 'bg-green-50 text-green-700 border border-green-200',
};

const Problems = () => {
  const [issues, setIssues] = useState(baseIssues);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    return issues.filter((i) => {
      const matchesStatus = statusFilter ? i.status === statusFilter : true;
      const matchesText = `${i.village} ${i.type} ${i.description}`.toLowerCase().includes(q.toLowerCase());
      return matchesStatus && matchesText;
    });
  }, [issues, statusFilter, q]);

  const updateStatus = (id, status) => setIssues((list) => list.map((i) => (i.id === id ? { ...i, status } : i)));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold text-gray-800">Field Problems</h2>
        <div className="flex items-center gap-3">
          <input
            placeholder="Search problems..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white"
          >
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((i) => (
          <div key={i.id} className={`p-5 rounded-xl bg-white/80 backdrop-blur-md ${statusColor[i.status]}`}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="font-semibold text-gray-800">{i.type}</div>
              <span className="text-xs text-gray-500">{new Date(i.reportedAt).toLocaleString()}</span>
            </div>
            <div className="text-sm text-gray-700 mb-2">{i.description}</div>
            <div className="text-sm text-gray-500 mb-4">Village: <span className="text-gray-700 font-medium">{i.village}</span></div>
            <div className="flex items-center justify-end gap-2">
              {i.status !== 'open' && (
                <Button variant="secondary" onClick={() => updateStatus(i.id, 'open')}><AlertTriangle size={16} /> Open</Button>
              )}
              {i.status !== 'in_progress' && (
                <Button variant="secondary" onClick={() => updateStatus(i.id, 'in_progress')}>In Progress</Button>
              )}
              {i.status !== 'resolved' && (
                <Button onClick={() => updateStatus(i.id, 'resolved')}><Check size={16} /> Resolve</Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Problems;


