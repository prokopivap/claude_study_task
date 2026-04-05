import { useState, useEffect } from 'react';
import { api } from '../api/client';
import toast from 'react-hot-toast';
import TransactionModal from '../components/TransactionModal';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // null | 'new' | transaction object
  const [filters, setFilters] = useState({ categoryId: '', dateFrom: '', dateTo: '', q: '' });

  const limit = 20;

  const load = async () => {
    const params = new URLSearchParams({ page, limit });
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    const endpoint = filters.q
      ? `/search?${params}&q=${encodeURIComponent(filters.q)}`
      : `/transactions?${params}`;
    const data = await api.get(endpoint);
    const txList = data.transactions ?? data;
    setTransactions(txList);
    setTotal(data.total ?? txList.length);
  };

  useEffect(() => { load(); }, [page, filters]);
  useEffect(() => {
    api.get('/categories').then(setCategories);
  }, []);

  const handleSave = async (form) => {
    try {
      if (modal && modal.id) {
        await api.put(`/transactions/${modal.id}`, form);
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', form);
        toast.success('Transaction created');
      }
      setModal(null);
      setPage(1);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Transactions</h1>
        <button
          onClick={() => setModal('new')}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >+ New</button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <input type="text" placeholder="Search description..."
          className="border rounded-lg px-3 py-2 text-sm col-span-2 md:col-span-1"
          value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select className="border rounded-lg px-3 py-2 text-sm"
          value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="date" className="border rounded-lg px-3 py-2 text-sm"
          value={filters.dateFrom} onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })} />
        <input type="date" className="border rounded-lg px-3 py-2 text-sm"
          value={filters.dateTo} onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {transactions.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">No transactions found</td></tr>
            ) : transactions.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{t.date.slice(0, 10)}</td>
                <td className="px-4 py-3">{t.description || '—'}</td>
                <td className="px-4 py-3">
                  <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs">
                    {t.category.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-semibold text-red-500">
                  -${t.amount.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setModal(t)} className="text-indigo-600 hover:underline mr-3">Edit</button>
                  <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
        <span>{total} total</span>
        <div className="flex gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
            className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
          <span className="px-2 py-1">Page {page}</span>
          <button disabled={page * limit >= total} onClick={() => setPage(p => p + 1)}
            className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      </div>

      {modal && (
        <TransactionModal
          transaction={modal === 'new' ? null : modal}
          categories={categories}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
