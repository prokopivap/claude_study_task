import { useState, useEffect } from 'react';
import { api } from '../api/client';
import BudgetProgressBar from '../components/BudgetProgressBar';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState(null);
  const [recent, setRecent] = useState([]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    const dateFrom = `${currentMonth}-01`;
    const now = new Date();
    const dateTo = now.toISOString().slice(0, 10);

    Promise.all([
      api.get(`/transactions?dateFrom=${dateFrom}&dateTo=${dateTo}`),
      api.get(`/transactions?dateFrom=${dateFrom}&dateTo=${dateTo}&limit=5`),
      api.get('/budget'),
    ]).then(([allTxData, recentTxData, budgets]) => {
      const spent = allTxData.transactions.reduce((s, t) => s + t.amount, 0);
      setSummary({ spent, count: allTxData.total });
      setRecent(recentTxData.transactions);
      const currentBudget = budgets.find((b) => b.month === currentMonth);
      setBudget(currentBudget || null);
    });
  }, []);

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-sm text-gray-500">Spent this month</p>
          <p className="text-3xl font-bold text-indigo-600 mt-1">
            ${(summary?.spent ?? 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-sm text-gray-500">Transactions this month</p>
          <p className="text-3xl font-bold text-gray-700 mt-1">{summary?.count ?? 0}</p>
        </div>
      </div>

      {budget && (
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold mb-3">Budget — {currentMonth}</h2>
          <BudgetProgressBar spent={summary?.spent ?? 0} limit={budget.limit} />
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-5">
        <h2 className="font-semibold mb-3">Recent Transactions</h2>
        {recent.length === 0 ? (
          <p className="text-gray-400 text-sm">No transactions yet.</p>
        ) : (
          <ul className="divide-y">
            {recent.map((t) => (
              <li key={t.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-medium">{t.description || '—'}</p>
                  <p className="text-xs text-gray-400">{t.category.name} · {t.date.slice(0, 10)}</p>
                </div>
                <span className="font-semibold text-red-500">-${t.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
