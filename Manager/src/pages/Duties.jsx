import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { ashaWorkers, duties as baseDuties } from '../data/mockData';
import Modal from '../components/Modal';
import { Button } from '../components/Card';

const priorityColor = {
  high: 'text-red-600 bg-red-50',
  medium: 'text-yellow-700 bg-yellow-50',
  low: 'text-green-700 bg-green-50',
};

const Duties = () => {
  const [duties, setDuties] = useState(baseDuties);
  const [query, setQuery] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ workerId: '', title: '', dueDate: '', priority: 'medium', completed: false });

  const filtered = useMemo(() => {
    return duties.filter((d) => {
      const matchesText = d.title.toLowerCase().includes(query.toLowerCase());
      const matchesWorker = selectedWorkerId ? String(d.workerId) === String(selectedWorkerId) : true;
      return matchesText && matchesWorker;
    });
  }, [duties, query, selectedWorkerId]);

  const openCreate = () => {
    setEditing(null);
    setForm({ workerId: '', title: '', dueDate: '', priority: 'medium', completed: false });
    setModalOpen(true);
  };

  const openEdit = (duty) => {
    setEditing(duty);
    setForm({ workerId: duty.workerId, title: duty.title, dueDate: duty.dueDate, priority: duty.priority, completed: duty.completed });
    setModalOpen(true);
  };

  const saveDuty = () => {
    if (!form.workerId || !form.title || !form.dueDate) return;
    const worker = ashaWorkers.find((w) => w.id === Number(form.workerId));
    if (editing) {
      setDuties((list) => list.map((d) => (d.id === editing.id ? { ...d, ...form, worker: worker?.name || d.worker } : d)));
    } else {
      const newDuty = {
        id: Date.now(),
        workerId: Number(form.workerId),
        worker: worker?.name || 'Unknown',
        title: form.title,
        dueDate: form.dueDate,
        priority: form.priority,
        completed: !!form.completed,
      };
      setDuties((list) => [newDuty, ...list]);
    }
    setModalOpen(false);
  };

  const removeDuty = (id) => setDuties((list) => list.filter((d) => d.id !== id));
  const toggleCompleted = (id) => setDuties((list) => list.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d)));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold text-gray-800">ASHA Duties</h2>
        <div className="flex items-center gap-3">
          <input
            placeholder="Search duties..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500"
          />
          <select
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white"
          >
            <option value="">All workers</option>
            {ashaWorkers.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
          <Button onClick={openCreate} className="flex items-center gap-2">
            <Plus size={18} />
            Add Duty
          </Button>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Title</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Worker</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Due Date</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Priority</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-gray-500">Status</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((duty) => (
                <tr key={duty.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800">{duty.title}</td>
                  <td className="px-6 py-4 text-gray-700">{duty.worker}</td>
                  <td className="px-6 py-4 text-gray-700">{duty.dueDate}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColor[duty.priority]}`}>{duty.priority}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {duty.completed ? (
                      <span className="inline-flex items-center gap-1 text-green-700"><CheckCircle2 size={16} /> Completed</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-yellow-700"><Clock size={16} /> Pending</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Button 
                        variant="secondary" 
                        onClick={() => toggleCompleted(duty.id)}
                        className="min-w-[80px] justify-center"
                      >
                        Toggle
                      </Button>
                      <Button 
                        variant="secondary" 
                        onClick={() => openEdit(duty)}
                        className="min-w-[40px] justify-center"
                      >
                        <Pencil size={16} />
                      </Button>
                      <Button 
                        variant="danger" 
                        onClick={() => removeDuty(duty.id)}
                        className="min-w-[40px] justify-center"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Duty' : 'Add Duty'}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Worker</label>
              <select
                value={form.workerId}
                onChange={(e) => setForm((f) => ({ ...f, workerId: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white"
              >
                <option value="">Select worker...</option>
                {ashaWorkers.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Household survey - Sector A"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <div className="grid grid-cols-3 gap-3">
              {['low','medium','high'].map((p) => (
                <button
                  key={p}
                  onClick={() => setForm((f) => ({ ...f, priority: p }))}
                  className={`p-3 rounded-lg border ${form.priority === p ? 'border-sky-500 bg-sky-50' : 'border-gray-200 hover:bg-gray-50'}`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <Button onClick={saveDuty} className="w-full min-h-[44px] justify-center">
            {editing ? 'Update Duty' : 'Create Duty'}
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default Duties;


