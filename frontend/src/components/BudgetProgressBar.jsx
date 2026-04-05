export default function BudgetProgressBar({ spent, limit }) {
  const percent = Math.min((spent / limit) * 100, 100);
  const color =
    percent >= 100 ? 'bg-red-500' :
    percent >= 80  ? 'bg-orange-400' :
    percent >= 50  ? 'bg-yellow-400' :
                     'bg-green-500';

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>Spent: <strong>${spent.toFixed(2)}</strong></span>
        <span>Limit: <strong>${limit.toFixed(2)}</strong></span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
        <div
          className={`h-4 rounded-full transition-all ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-1 text-right">{percent.toFixed(1)}% used</p>
    </div>
  );
}
