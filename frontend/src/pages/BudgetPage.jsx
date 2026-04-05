import { useState, useEffect } from 'react';
import { api } from '../api/client';
import toast from 'react-hot-toast';
import BudgetProgressBar from '../components/BudgetProgressBar';

export default function BudgetPage() {
  const [budgets, setBudgets] = useState([]);
  const [form, setForm] = useState({ month: new Date().toISOString().slice(0, 7), limit: '' });
  const [editId, setEditId] = useState(null);
  const [spentMap, setSpentMap] = useState({});

  const load = async () => {
    const data = await api.get('/budget');
    setBudgets(data);

    const spends = {};
    await Promise.all(data.map(async (b) => {
      const dateFrom = `${b.month}-01`;
      const now = new Date();
      const dateTo = now.toISOString().slice(0, 10);
      const tx = await api.get(`/transactions?dateFrom=${dateFrom}&dateTo=${dateTo}&limit=1000`);
      spends[b.month] = tx.transactions.reduce((s, t) => s + t.amount, 0);
    }));
    setSpentMap(spends);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/budget/${editId}`, { limit: parseFloat(form.limit) });
        toast.success('Budget updated');
        setEditId(null);
      } else {
        await api.post('/budget', form);
        toast.success('Budget set');
      }
      setForm({ month: new Date().toISOString().slice(0, 7), limit: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startEdit = (b) => {
    setEditId(b.id);
    setForm({ month: b.month, limit: b.limit });
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Monthly Budgets</h1>

      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-semibold mb-4">{editId ? 'Edit Budget' : 'Set New Budget'}</h2>
        <form onSubmit={handleSubmit} className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Month</label>
            <input type="month" required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
              disabled={!!editId}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Limit ($)</label>
            <input type="number" step="0.01" min="0.01" required
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={form.limit}
              onChange={(e) => setForm({ ...form, limit: e.target.value })}
            />
          </div>
          <button type="submit"
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 h-10">
            {editId ? 'Update' : 'Save'}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setForm({ month: new Date().toISOString().slice(0, 7), limit: '' }); }}
              className="border px-4 py-2 rounded-lg hover:bg-gray-50 h-10">Cancel</button>
          )}
        </form>
      </div>

      <div className="space-y-4">
        {budgets.length === 0 ? (
          <p className="text-gray-400 text-sm">No budgets set yet.</p>
        ) : budgets.map((b) => (
          <div key={b.id} className="bg-white rounded-xl shadow p-5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-700">{b.month}</h3>
              <button onClick={() => startEdit(b)} className="text-sm text-indigo-600 hover:underline">Edit</button>
            </div>
            <BudgetProgressBar spent={spentMap[b.month] ?? 0} limit={b.limit} />
          </div>
        ))}
      </div>
    </div>
  );
}
